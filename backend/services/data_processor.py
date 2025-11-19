import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder, StandardScaler
import logging
from typing import Dict, List, Any, Tuple
import io

logger = logging.getLogger(__name__)

class DataProcessor:
    """Handles data preprocessing for the clustering algorithm"""
    
    def __init__(self):
        self.label_encoders = {}
        self.scaler = StandardScaler()
        self.categorical_columns = [
            'gender', 'preferred_learning_style', 'participation_in_discussions',
            'use_of_educational_tech', 'self_reported_stress_level'
        ]
        self.numerical_columns = [
            'age', 'study_hours_per_week', 'online_courses_completed',
            'assignment_completion_rate', 'exam_score', 'attendance_rate',
            'time_spent_on_social_media', 'sleep_hours_per_night'
        ]
    
    def preprocess_single_student(self, student_data: Dict[str, Any]) -> Dict[str, Any]:
        """Preprocess a single student's data"""
        try:
            processed_data = student_data.copy()
            
            # Convert categorical data to numerical
            for col in self.categorical_columns:
                if col in processed_data:
                    processed_data[col] = self._encode_categorical(col, processed_data[col])
            
            # Ensure numerical columns are properly typed
            for col in self.numerical_columns:
                if col in processed_data:
                    processed_data[col] = float(processed_data[col])
            
            # Add derived features
            processed_data = self._add_derived_features(processed_data)
            
            return processed_data
            
        except Exception as e:
            logger.error(f"Error preprocessing student data: {str(e)}")
            raise
    
    def process_csv_file(self, file) -> Dict[str, Any]:
        """Process uploaded CSV file"""
        try:
            # Read CSV file
            content = file.read()
            df = pd.read_csv(io.StringIO(content.decode('utf-8')))
            
            # Standardize column names
            df.columns = [col.lower().replace(' ', '_').replace('(%)', '').replace('(hours/week)', '').replace('(hours)', '') for col in df.columns]
            
            # Validate required columns
            required_columns = ['name'] + self.categorical_columns + self.numerical_columns
            missing_columns = [col for col in required_columns if col not in df.columns]
            
            if missing_columns:
                return {
                    'success': False,
                    'errors': f"Missing required columns: {missing_columns}"
                }
            
            # Process each row
            processed_students = []
            errors = []
            
            for index, row in df.iterrows():
                try:
                    student_data = row.to_dict()
                    processed_student = self.preprocess_single_student(student_data)
                    processed_students.append(processed_student)
                except Exception as e:
                    errors.append(f"Row {index + 1}: {str(e)}")
            
            if errors and len(processed_students) == 0:
                return {
                    'success': False,
                    'errors': errors
                }
            
            return {
                'success': True,
                'data': processed_students,
                'processed_count': len(processed_students),
                'errors': errors if errors else None
            }
            
        except Exception as e:
            logger.error(f"Error processing CSV file: {str(e)}")
            return {
                'success': False,
                'errors': f"CSV processing error: {str(e)}"
            }
    
    def prepare_clustering_data(self, students_data: List[Dict[str, Any]]) -> Tuple[np.ndarray, List[str]]:
        """Prepare data for clustering algorithm"""
        try:
            # Convert to DataFrame
            df = pd.DataFrame(students_data)
            
            # Select features for clustering (enhanced feature set)
            feature_columns = self.categorical_columns + self.numerical_columns + [
                'performance_score', 'engagement_score', 'balance_score',
                'learning_style_score', 'adaptability_score', 'collaboration_potential'
            ]
            
            # Extract features
            features = []
            student_names = []
            
            for _, row in df.iterrows():
                student_features = []
                for col in feature_columns:
                    if col in row:
                        student_features.append(row[col])
                    else:
                        student_features.append(0)  # Default value for missing features
                
                features.append(student_features)
                student_names.append(row.get('name', f"Student_{len(student_names) + 1}"))
            
            # Convert to numpy array and normalize
            features_array = np.array(features)
            normalized_features = self.scaler.fit_transform(features_array)
            
            return normalized_features, student_names
            
        except Exception as e:
            logger.error(f"Error preparing clustering data: {str(e)}")
            raise
    
    def _encode_categorical(self, column: str, value: str) -> int:
        """Encode categorical values to numerical"""
        if column not in self.label_encoders:
            self.label_encoders[column] = LabelEncoder()
        
        # Define mappings for known categorical values
        mappings = {
            'gender': {'male': 0, 'female': 1, 'other': 2},
            'preferred_learning_style': {
                'visual': 0, 'auditory': 1, 'kinesthetic': 2, 'reading/writing': 3
            },
            'participation_in_discussions': {'no': 0, 'yes': 1},
            'use_of_educational_tech': {'no': 0, 'yes': 1},
            'self_reported_stress_level': {'low': 0, 'medium': 1, 'high': 2}
        }
        
        if column in mappings:
            return mappings[column].get(str(value).lower(), 0)
        
        # Fallback to label encoder
        try:
            return self.label_encoders[column].fit_transform([str(value)])[0]
        except:
            return 0
    
    def _add_derived_features(self, student_data: Dict[str, Any]) -> Dict[str, Any]:
        """Add sophisticated derived features for better clustering accuracy"""
        try:
            # Performance score (weighted combination of academic metrics)
            exam_score = student_data.get('exam_score', 0)
            assignment_rate = student_data.get('assignment_completion_rate', 0)
            attendance = student_data.get('attendance_rate', 0)

            # Academic performance with attendance factor
            student_data['performance_score'] = (
                exam_score * 0.5 +
                assignment_rate * 0.3 +
                attendance * 0.2
            )

            # Engagement score (comprehensive learning engagement)
            study_hours = student_data.get('study_hours_per_week', 0)
            participation = student_data.get('participation_in_discussions', 0)
            online_courses = student_data.get('online_courses_completed', 0)
            tech_usage = student_data.get('use_of_educational_tech', 0)

            # Normalize study hours (40 hours/week is maximum reasonable)
            study_hours_normalized = min(study_hours / 40.0, 1.0) * 100
            participation_score = participation * 50  # Convert binary to score
            tech_score = tech_usage * 25  # Convert binary to score
            online_courses_score = min(online_courses / 10.0, 1.0) * 100  # Cap at 10 courses

            student_data['engagement_score'] = (
                study_hours_normalized * 0.4 +
                participation_score * 0.3 +
                tech_score * 0.2 +
                online_courses_score * 0.1
            )

            # Balance score (comprehensive well-being indicator)
            sleep_hours = student_data.get('sleep_hours_per_night', 8)
            social_media_time = student_data.get('time_spent_on_social_media', 0)
            stress_level = student_data.get('self_reported_stress_level', 1)
            age = student_data.get('age', 20)

            # Sleep quality score (7-9 hours is optimal)
            if 7 <= sleep_hours <= 9:
                sleep_score = 100
            else:
                sleep_score = max(0, 100 - abs(sleep_hours - 8) * 15)

            # Social media usage score (moderate usage is better)
            if social_media_time <= 2:
                social_media_score = 100
            elif social_media_time <= 4:
                social_media_score = 75
            else:
                social_media_score = max(0, 100 - (social_media_time - 4) * 10)

            # Stress level score (lower stress is better)
            stress_score = max(0, (2 - stress_level) * 50)

            # Age factor (normalize around typical student age)
            age_factor = max(0.5, 1 - abs(age - 20) * 0.05)

            student_data['balance_score'] = (
                sleep_score * 0.4 +
                social_media_score * 0.3 +
                stress_score * 0.3
            ) * age_factor

            # Learning style compatibility score
            learning_style = student_data.get('preferred_learning_style', 0)
            student_data['learning_style_score'] = learning_style * 25

            # Overall adaptability score
            student_data['adaptability_score'] = (
                student_data['engagement_score'] * 0.4 +
                student_data['balance_score'] * 0.3 +
                student_data['learning_style_score'] * 0.3
            )

            # Peer compatibility indicators
            student_data['collaboration_potential'] = (
                participation * 30 +
                tech_usage * 20 +
                (100 - stress_level * 25) +  # Lower stress = better collaboration
                min(study_hours / 20.0, 1.0) * 25  # Moderate study hours
            )

            return student_data

        except Exception as e:
            logger.error(f"Error adding derived features: {str(e)}")
            return student_data

    def get_feature_importance(self) -> Dict[str, float]:
        """Return feature importance weights for clustering"""
        return {
            'performance_score': 0.25,
            'engagement_score': 0.20,
            'balance_score': 0.15,
            'adaptability_score': 0.15,
            'collaboration_potential': 0.10,
            'learning_style_score': 0.10,
            'age': 0.05
        }
