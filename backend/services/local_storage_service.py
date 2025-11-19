import json
import os
import logging
from datetime import datetime
from typing import Dict, List, Any, Optional
import uuid

logger = logging.getLogger(__name__)

class LocalStorageService:
    """Handles local file-based data storage operations"""

    def __init__(self):
        self.data_dir = os.path.join(os.path.dirname(__file__), '..', 'data')
        self.students_file = os.path.join(self.data_dir, 'students.json')
        self.clustering_file = os.path.join(self.data_dir, 'clustering_results.json')
        self.analytics_file = os.path.join(self.data_dir, 'analytics.json')

        # Create data directory if it doesn't exist
        os.makedirs(self.data_dir, exist_ok=True)

        # Initialize data files if they don't exist
        self._initialize_data_files()

        logger.info("Local storage service initialized successfully")

    def _initialize_data_files(self):
        """Initialize data files with empty structures"""
        if not os.path.exists(self.students_file):
            self._save_json(self.students_file, [])

        if not os.path.exists(self.clustering_file):
            self._save_json(self.clustering_file, [])

        if not os.path.exists(self.analytics_file):
            self._save_json(self.analytics_file, {
                'total_students': 0,
                'total_clustering_sessions': 0,
                'average_group_size': 0,
                'last_clustering': None,
                'clustering_history': []
            })

    def _load_json(self, file_path: str) -> Any:
        """Load data from JSON file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except (FileNotFoundError, json.JSONDecodeError) as e:
            logger.error(f"Error loading {file_path}: {str(e)}")
            return [] if 'students' in file_path or 'clustering' in file_path else {}

    def _save_json(self, file_path: str, data: Any) -> bool:
        """Save data to JSON file"""
        try:
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2, ensure_ascii=False, default=str)
            return True
        except Exception as e:
            logger.error(f"Error saving {file_path}: {str(e)}")
            return False

    def store_student_data(self, student_data: Dict[str, Any]) -> str:
        """Store individual student data"""
        try:
            students = self._load_json(self.students_file)

            # Add unique ID and timestamp
            student_data['id'] = str(uuid.uuid4())
            student_data['created_at'] = datetime.now().isoformat()

            students.append(student_data)

            if self._save_json(self.students_file, students):
                self._update_analytics()
                logger.info(f"Student data stored with ID: {student_data['id']}")
                return student_data['id']
            else:
                raise Exception("Failed to save student data")

        except Exception as e:
            logger.error(f"Error storing student data: {str(e)}")
            raise

    def store_batch_data(self, students_data: List[Dict[str, Any]]) -> str:
        """Store batch student data"""
        try:
            existing_students = self._load_json(self.students_file)
            batch_id = str(uuid.uuid4())

            # Add metadata to each student
            for student in students_data:
                student['id'] = str(uuid.uuid4())
                student['batch_id'] = batch_id
                student['created_at'] = datetime.now().isoformat()

            # Add to existing students
            existing_students.extend(students_data)

            if self._save_json(self.students_file, existing_students):
                self._update_analytics()
                logger.info(f"Batch data stored with ID: {batch_id}, {len(students_data)} students")
                return batch_id
            else:
                raise Exception("Failed to save batch data")

        except Exception as e:
            logger.error(f"Error storing batch data: {str(e)}")
            raise

    def get_students(self) -> List[Dict[str, Any]]:
        """Retrieve all students"""
        try:
            students = self._load_json(self.students_file)
            logger.info(f"Retrieved {len(students)} students")
            return students
        except Exception as e:
            logger.error(f"Error retrieving students: {str(e)}")
            return []

    def delete_student(self, student_id: str) -> bool:
        """Delete a student by ID"""
        try:
            students = self._load_json(self.students_file)
            new_students = [s for s in students if s.get('id') != student_id]
            if len(new_students) == len(students):
                logger.warning(f"Student not found for deletion: {student_id}")
                return False
            if self._save_json(self.students_file, new_students):
                self._update_analytics()
                logger.info(f"Deleted student: {student_id}")
                return True
            return False
        except Exception as e:
            logger.error(f"Error deleting student {student_id}: {str(e)}")
            return False

    def store_clustering_result(self, result_data: Dict[str, Any]) -> str:
        """Store clustering results"""
        try:
            results = self._load_json(self.clustering_file)

            # Add metadata
            result_data['id'] = str(uuid.uuid4())
            result_data['created_at'] = datetime.now().isoformat()

            results.append(result_data)

            if self._save_json(self.clustering_file, results):
                self._update_analytics()
                logger.info(f"Clustering result stored with ID: {result_data['id']}")
                return result_data['id']
            else:
                raise Exception("Failed to save clustering result")

        except Exception as e:
            logger.error(f"Error storing clustering result: {str(e)}")
            raise

    def get_clustering_results(self) -> List[Dict[str, Any]]:
        """Retrieve all clustering results"""
        try:
            results = self._load_json(self.clustering_file)
            logger.info(f"Retrieved {len(results)} clustering results")
            return results
        except Exception as e:
            logger.error(f"Error retrieving clustering results: {str(e)}")
            return []

    def get_all_clustering_results(self) -> List[Dict[str, Any]]:
        """Retrieve all clustering results (alias for compatibility)"""
        return self.get_clustering_results()

    def get_clustering_result(self, result_id: str) -> Dict[str, Any]:
        """Retrieve specific clustering result by ID"""
        try:
            results = self._load_json(self.clustering_file)
            for result in results:
                # Stored id field is 'id'
                if result.get('id') == result_id:
                    logger.info(f"Found clustering result: {result_id}")
                    return result
            logger.warning(f"Clustering result not found: {result_id}")
            return None
        except Exception as e:
            logger.error(f"Error retrieving clustering result {result_id}: {str(e)}")
            return None

    def get_analytics_data(self) -> Dict[str, Any]:
        """Get analytics data (ensures fresh, normalized schema)"""
        try:
            # Always recompute analytics to ensure latest schema and counts
            self._update_analytics()
            analytics = self._load_json(self.analytics_file)

            # Normalize any legacy history entries
            history = analytics.get('clustering_history', []) or []
            normalized = []
            for item in history:
                if isinstance(item, dict):
                    normalized.append({
                        'id': item.get('id') or item.get('result_id'),
                        'timestamp': item.get('timestamp') or item.get('date'),
                        'num_groups': item.get('num_groups') if item.get('num_groups') is not None else item.get('groups_count'),
                        'metrics': item.get('metrics', {}),
                        'parameters': item.get('parameters', {})
                    })
            analytics['clustering_history'] = normalized
            return analytics
        except Exception as e:
            logger.error(f"Error retrieving analytics: {str(e)}")
            return {
                'total_students': 0,
                'total_clustering_sessions': 0,
                'average_group_size': 0,
                'last_clustering': None,
                'clustering_history': []
            }

    def _update_analytics(self):
        """Update analytics data"""
        try:
            students = self._load_json(self.students_file)
            clustering_results = self._load_json(self.clustering_file)

            # Calculate analytics
            total_students = len(students)
            total_sessions = len(clustering_results)

            # Calculate average group size
            avg_group_size = 0
            if clustering_results:
                total_groups = sum(len(result.get('groups', [])) for result in clustering_results)
                if total_groups > 0:
                    avg_group_size = total_students / total_groups if total_students > 0 else 0

            # Get last clustering date
            last_clustering = None
            if clustering_results:
                last_result = max(clustering_results, key=lambda x: x.get('created_at', ''))
                last_clustering = last_result.get('created_at')

            analytics = {
                'total_students': total_students,
                'total_clustering_sessions': total_sessions,
                'average_group_size': round(avg_group_size, 2),
                'last_clustering': last_clustering,
                'clustering_history': [
                    {
                        'id': result.get('id'),
                        'timestamp': result.get('created_at'),
                        'num_groups': len(result.get('groups', {})),
                        'metrics': result.get('metrics', {}),
                        'parameters': result.get('parameters', {})
                    }
                    for result in clustering_results[-10:]
                ]
            }

            self._save_json(self.analytics_file, analytics)

        except Exception as e:
            logger.error(f"Error updating analytics: {str(e)}")

    def clear_all_data(self):
        """Clear all stored data (for testing/reset)"""
        try:
            self._save_json(self.students_file, [])
            self._save_json(self.clustering_file, [])
            self._initialize_data_files()
            logger.info("All data cleared successfully")
        except Exception as e:
            logger.error(f"Error clearing data: {str(e)}")
            raise
