import numpy as np
import pandas as pd
from sklearn.cluster import AgglomerativeClustering
from sklearn.metrics import silhouette_score, davies_bouldin_score
from scipy.cluster.hierarchy import dendrogram, linkage, fcluster
from scipy.spatial.distance import pdist
import matplotlib
matplotlib.use('Agg')  # Use non-GUI backend
import matplotlib.pyplot as plt
import seaborn as sns
import os
from datetime import datetime
import logging
from typing import Dict, List, Any, Tuple
from .data_processor import DataProcessor

logger = logging.getLogger(__name__)

class ClusteringService:
    """Handles hierarchical clustering operations"""
    
    def __init__(self):
        self.data_processor = DataProcessor()
        self.dendrogram_dir = 'static/dendrograms'
        os.makedirs(self.dendrogram_dir, exist_ok=True)
    
    def perform_clustering(self, students_data: List[Dict[str, Any]], params: Dict[str, Any]) -> Dict[str, Any]:
        """Perform hierarchical clustering on student data"""
        try:
            # Prepare data for clustering
            features, student_names = self.data_processor.prepare_clustering_data(students_data)
            
            # Extract clustering parameters
            n_clusters = params.get('n_clusters', self._determine_optimal_clusters(features))
            linkage_method = params.get('linkage', 'ward')
            distance_metric = params.get('distance_metric', 'euclidean')
            
            # Perform hierarchical clustering
            clustering_result = self._execute_clustering(
                features, student_names, n_clusters, linkage_method, distance_metric
            )
            
            # Generate dendrogram
            dendrogram_path = self._generate_dendrogram(
                features, student_names, linkage_method, distance_metric
            )
            
            # Calculate clustering metrics
            metrics = self._calculate_metrics(features, clustering_result['labels'])
            
            # Analyze group composition
            group_analysis = self._analyze_groups(students_data, clustering_result['groups'])
            
            return {
                'groups': clustering_result['groups'],
                'labels': clustering_result['labels'],
                'metrics': metrics,
                'dendrogram_path': dendrogram_path,
                'group_analysis': group_analysis,
                'parameters': {
                    'n_clusters': n_clusters,
                    'linkage': linkage_method,
                    'distance_metric': distance_metric
                },
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error performing clustering: {str(e)}")
            raise
    
    def _execute_clustering(self, features: np.ndarray, student_names: List[str], 
                          n_clusters: int, linkage_method: str, distance_metric: str) -> Dict[str, Any]:
        """Execute the clustering algorithm"""
        try:
            # Create clustering model
            clustering = AgglomerativeClustering(
                n_clusters=n_clusters,
                linkage=linkage_method,
                metric=distance_metric if linkage_method != 'ward' else 'euclidean'
            )
            
            # Fit the model
            labels = clustering.fit_predict(features)
            
            # Organize students into groups
            groups = {}
            for i, label in enumerate(labels):
                group_id = f"Group_{label + 1}"
                if group_id not in groups:
                    groups[group_id] = []
                groups[group_id].append({
                    'name': student_names[i],
                    'index': i
                })
            
            return {
                'groups': groups,
                'labels': labels
            }
            
        except Exception as e:
            logger.error(f"Error executing clustering: {str(e)}")
            raise
    
    def _determine_optimal_clusters(self, features: np.ndarray) -> int:
        """Determine optimal number of clusters using multiple methods for better accuracy"""
        try:
            n_samples = len(features)
            max_clusters = min(10, n_samples // 2)

            if max_clusters < 2:
                return 2

            # Method 1: Silhouette Analysis
            silhouette_scores = []
            davies_bouldin_scores = []
            inertias = []
            cluster_range = range(2, max_clusters + 1)

            for n_clusters in cluster_range:
                clustering = AgglomerativeClustering(n_clusters=n_clusters, linkage='ward')
                labels = clustering.fit_predict(features)

                # Calculate multiple metrics
                sil_score = silhouette_score(features, labels)
                db_score = davies_bouldin_score(features, labels)

                silhouette_scores.append(sil_score)
                davies_bouldin_scores.append(db_score)

                # Calculate within-cluster sum of squares (inertia)
                inertia = 0
                for cluster_id in range(n_clusters):
                    cluster_points = features[labels == cluster_id]
                    if len(cluster_points) > 0:
                        centroid = np.mean(cluster_points, axis=0)
                        inertia += np.sum((cluster_points - centroid) ** 2)
                inertias.append(inertia)

            # Method 2: Elbow Method
            optimal_elbow = self._find_elbow_point(inertias, cluster_range)

            # Method 3: Best silhouette score
            optimal_silhouette = cluster_range[np.argmax(silhouette_scores)]

            # Method 4: Best Davies-Bouldin score (lower is better)
            optimal_db = cluster_range[np.argmin(davies_bouldin_scores)]

            # Combine methods with weighted voting
            candidates = [optimal_elbow, optimal_silhouette, optimal_db]
            weights = [0.3, 0.4, 0.3]  # Prioritize silhouette score

            # Calculate weighted average and round to nearest integer
            optimal_clusters = int(np.round(np.average(candidates, weights=weights)))

            # Ensure it's within valid range
            optimal_clusters = max(2, min(optimal_clusters, max_clusters))

            logger.info(f"Optimal clusters - Elbow: {optimal_elbow}, Silhouette: {optimal_silhouette}, "
                       f"Davies-Bouldin: {optimal_db}, Final: {optimal_clusters}")

            return optimal_clusters

        except Exception as e:
            logger.error(f"Error determining optimal clusters: {str(e)}")
            return min(4, len(features) // 2)  # Fallback

    def _find_elbow_point(self, inertias: List[float], cluster_range: range) -> int:
        """Find elbow point using the rate of change method"""
        try:
            if len(inertias) < 3:
                return cluster_range[0]

            # Calculate the rate of change
            rates = []
            for i in range(1, len(inertias)):
                rate = abs(inertias[i-1] - inertias[i])
                rates.append(rate)

            # Find the point where the rate of change starts to level off
            # Look for the largest drop in the rate of change
            if len(rates) < 2:
                return cluster_range[0]

            rate_changes = []
            for i in range(1, len(rates)):
                rate_change = rates[i-1] - rates[i]
                rate_changes.append(rate_change)

            # Find the elbow point
            elbow_idx = np.argmax(rate_changes) + 2  # +2 because we start from index 2
            elbow_clusters = cluster_range[min(elbow_idx, len(cluster_range) - 1)]

            return elbow_clusters

        except Exception as e:
            logger.error(f"Error finding elbow point: {str(e)}")
            return cluster_range[0]
    
    def _generate_dendrogram(self, features: np.ndarray, student_names: List[str], 
                           linkage_method: str, distance_metric: str) -> str:
        """Generate and save dendrogram visualization"""
        try:
            # Calculate linkage matrix
            if linkage_method == 'ward':
                linkage_matrix = linkage(features, method='ward')
            else:
                distances = pdist(features, metric=distance_metric)
                linkage_matrix = linkage(distances, method=linkage_method)
            
            # Create dendrogram plot
            plt.figure(figsize=(15, 8))
            plt.title('Hierarchical Clustering Dendrogram', fontsize=16, fontweight='bold')
            plt.xlabel('Student Index', fontsize=12)
            plt.ylabel('Distance', fontsize=12)
            
            # Generate dendrogram
            dendrogram(
                linkage_matrix,
                labels=student_names,
                leaf_rotation=90,
                leaf_font_size=8,
                color_threshold=0.7 * max(linkage_matrix[:, 2])
            )
            
            plt.tight_layout()
            
            # Save dendrogram
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"dendrogram_{timestamp}.png"
            filepath = os.path.join(self.dendrogram_dir, filename)
            plt.savefig(filepath, dpi=300, bbox_inches='tight')
            plt.close()
            
            return filepath
            
        except Exception as e:
            logger.error(f"Error generating dendrogram: {str(e)}")
            return None
    
    def _calculate_metrics(self, features: np.ndarray, labels: np.ndarray) -> Dict[str, float]:
        """Calculate clustering quality metrics"""
        try:
            metrics = {}
            
            # Silhouette Score
            if len(np.unique(labels)) > 1:
                metrics['silhouette_score'] = silhouette_score(features, labels)
                metrics['davies_bouldin_score'] = davies_bouldin_score(features, labels)
            else:
                metrics['silhouette_score'] = 0.0
                metrics['davies_bouldin_score'] = float('inf')
            
            # Dunn Index (simplified version)
            metrics['dunn_index'] = self._calculate_dunn_index(features, labels)
            
            # Inertia (within-cluster sum of squares)
            metrics['inertia'] = self._calculate_inertia(features, labels)
            
            return metrics
            
        except Exception as e:
            logger.error(f"Error calculating metrics: {str(e)}")
            return {}
    
    def _calculate_dunn_index(self, features: np.ndarray, labels: np.ndarray) -> float:
        """Calculate Dunn Index for cluster validation"""
        try:
            unique_labels = np.unique(labels)
            if len(unique_labels) < 2:
                return 0.0
            
            # Calculate minimum inter-cluster distance
            min_inter_cluster_dist = float('inf')
            for i, label1 in enumerate(unique_labels):
                for j, label2 in enumerate(unique_labels):
                    if i < j:
                        cluster1 = features[labels == label1]
                        cluster2 = features[labels == label2]
                        
                        # Calculate minimum distance between clusters
                        min_dist = np.min([
                            np.linalg.norm(p1 - p2) 
                            for p1 in cluster1 
                            for p2 in cluster2
                        ])
                        min_inter_cluster_dist = min(min_inter_cluster_dist, min_dist)
            
            # Calculate maximum intra-cluster distance
            max_intra_cluster_dist = 0.0
            for label in unique_labels:
                cluster = features[labels == label]
                if len(cluster) > 1:
                    max_dist = np.max([
                        np.linalg.norm(p1 - p2) 
                        for i, p1 in enumerate(cluster) 
                        for j, p2 in enumerate(cluster) 
                        if i < j
                    ])
                    max_intra_cluster_dist = max(max_intra_cluster_dist, max_dist)
            
            return min_inter_cluster_dist / max_intra_cluster_dist if max_intra_cluster_dist > 0 else 0.0
            
        except Exception as e:
            logger.error(f"Error calculating Dunn index: {str(e)}")
            return 0.0
    
    def _calculate_inertia(self, features: np.ndarray, labels: np.ndarray) -> float:
        """Calculate within-cluster sum of squares"""
        try:
            inertia = 0.0
            unique_labels = np.unique(labels)
            
            for label in unique_labels:
                cluster = features[labels == label]
                if len(cluster) > 0:
                    centroid = np.mean(cluster, axis=0)
                    inertia += np.sum((cluster - centroid) ** 2)
            
            return inertia
            
        except Exception as e:
            logger.error(f"Error calculating inertia: {str(e)}")
            return 0.0
    
    def _analyze_groups(self, students_data: List[Dict[str, Any]], groups: Dict[str, List]) -> Dict[str, Any]:
        """Analyze the composition and balance of formed groups"""
        try:
            analysis = {}
            
            for group_id, members in groups.items():
                group_stats = {
                    'size': len(members),
                    'performance_stats': {},
                    'learning_style_distribution': {},
                    'diversity_metrics': {}
                }
                
                # Extract member data
                member_data = []
                for member in members:
                    student_data = students_data[member['index']]
                    member_data.append(student_data)
                
                # Calculate performance statistics
                performance_scores = [s.get('performance_score', 0) for s in member_data]
                group_stats['performance_stats'] = {
                    'mean': np.mean(performance_scores),
                    'std': np.std(performance_scores),
                    'min': np.min(performance_scores),
                    'max': np.max(performance_scores)
                }
                
                # Learning style distribution
                learning_styles = [s.get('preferred_learning_style', 'unknown') for s in member_data]
                style_counts = {}
                for style in learning_styles:
                    style_counts[style] = style_counts.get(style, 0) + 1
                group_stats['learning_style_distribution'] = style_counts
                
                # Diversity metrics
                group_stats['diversity_metrics'] = {
                    'performance_diversity': np.std(performance_scores),
                    'learning_style_diversity': len(set(learning_styles)),
                    'gender_diversity': len(set([s.get('gender', 'unknown') for s in member_data]))
                }
                
                analysis[group_id] = group_stats
            
            return analysis
            
        except Exception as e:
            logger.error(f"Error analyzing groups: {str(e)}")
            return {}
