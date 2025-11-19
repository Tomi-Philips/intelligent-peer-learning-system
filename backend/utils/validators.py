from typing import Dict, Any, List
import re

def validate_student_data(data: Dict[str, Any]) -> Dict[str, Any]:
    """Validate individual student data"""
    errors = []
    
    # Required fields
    required_fields = ['name']
    for field in required_fields:
        if field not in data or not data[field]:
            errors.append(f"Missing required field: {field}")
    
    # Validate name
    if 'name' in data:
        if not isinstance(data['name'], str) or len(data['name'].strip()) < 2:
            errors.append("Name must be a string with at least 2 characters")
    
    # Validate age
    if 'age' in data:
        try:
            age = int(data['age'])
            if age < 16 or age > 100:
                errors.append("Age must be between 16 and 100")
        except (ValueError, TypeError):
            errors.append("Age must be a valid number")
    
    # Validate gender
    if 'gender' in data:
        valid_genders = ['male', 'female', 'other']
        if str(data['gender']).lower() not in valid_genders:
            errors.append(f"Gender must be one of: {valid_genders}")
    
    # Validate study hours
    if 'study_hours_per_week' in data:
        try:
            hours = float(data['study_hours_per_week'])
            if hours < 0 or hours > 168:  # 168 hours in a week
                errors.append("Study hours per week must be between 0 and 168")
        except (ValueError, TypeError):
            errors.append("Study hours per week must be a valid number")
    
    # Validate learning style
    if 'preferred_learning_style' in data:
        valid_styles = ['visual', 'auditory', 'kinesthetic', 'reading/writing']
        if str(data['preferred_learning_style']).lower() not in valid_styles:
            errors.append(f"Learning style must be one of: {valid_styles}")
    
    # Validate online courses
    if 'online_courses_completed' in data:
        try:
            courses = int(data['online_courses_completed'])
            if courses < 0:
                errors.append("Online courses completed cannot be negative")
        except (ValueError, TypeError):
            errors.append("Online courses completed must be a valid number")
    
    # Validate participation
    if 'participation_in_discussions' in data:
        valid_participation = ['yes', 'no', True, False, 1, 0]
        if data['participation_in_discussions'] not in valid_participation:
            errors.append("Participation in discussions must be yes/no or true/false")
    
    # Validate percentage fields
    percentage_fields = ['assignment_completion_rate', 'exam_score', 'attendance_rate']
    for field in percentage_fields:
        if field in data:
            try:
                value = float(data[field])
                if value < 0 or value > 100:
                    errors.append(f"{field} must be between 0 and 100")
            except (ValueError, TypeError):
                errors.append(f"{field} must be a valid number")
    
    # Validate educational tech usage
    if 'use_of_educational_tech' in data:
        valid_tech = ['yes', 'no', True, False, 1, 0]
        if data['use_of_educational_tech'] not in valid_tech:
            errors.append("Use of educational tech must be yes/no or true/false")
    
    # Validate stress level
    if 'self_reported_stress_level' in data:
        valid_stress = ['low', 'medium', 'high']
        if str(data['self_reported_stress_level']).lower() not in valid_stress:
            errors.append(f"Stress level must be one of: {valid_stress}")
    
    # Validate social media time
    if 'time_spent_on_social_media' in data:
        try:
            time = float(data['time_spent_on_social_media'])
            if time < 0 or time > 168:  # 168 hours in a week
                errors.append("Social media time must be between 0 and 168 hours per week")
        except (ValueError, TypeError):
            errors.append("Social media time must be a valid number")
    
    # Validate sleep hours
    if 'sleep_hours_per_night' in data:
        try:
            sleep = float(data['sleep_hours_per_night'])
            if sleep < 0 or sleep > 24:
                errors.append("Sleep hours per night must be between 0 and 24")
        except (ValueError, TypeError):
            errors.append("Sleep hours per night must be a valid number")
    
    return {
        'valid': len(errors) == 0,
        'errors': errors
    }

def validate_clustering_params(params: Dict[str, Any]) -> Dict[str, Any]:
    """Validate clustering parameters"""
    errors = []
    
    # Validate number of clusters
    if 'n_clusters' in params:
        try:
            n_clusters = int(params['n_clusters'])
            if n_clusters < 2 or n_clusters > 50:
                errors.append("Number of clusters must be between 2 and 50")
        except (ValueError, TypeError):
            errors.append("Number of clusters must be a valid integer")
    
    # Validate linkage method
    if 'linkage' in params:
        valid_linkage = ['ward', 'complete', 'average', 'single']
        if params['linkage'] not in valid_linkage:
            errors.append(f"Linkage method must be one of: {valid_linkage}")
    
    # Validate distance metric
    if 'distance_metric' in params:
        valid_metrics = ['euclidean', 'manhattan', 'cosine', 'chebyshev']
        if params['distance_metric'] not in valid_metrics:
            errors.append(f"Distance metric must be one of: {valid_metrics}")
        
        # Ward linkage only works with euclidean distance
        if params.get('linkage') == 'ward' and params['distance_metric'] != 'euclidean':
            errors.append("Ward linkage method only works with euclidean distance metric")
    
    return {
        'valid': len(errors) == 0,
        'errors': errors
    }

def validate_csv_headers(headers: List[str]) -> Dict[str, Any]:
    """Validate CSV file headers"""
    errors = []
    
    # Required headers (case-insensitive)
    required_headers = [
        'name', 'age', 'gender', 'study_hours_per_week', 'preferred_learning_style',
        'online_courses_completed', 'participation_in_discussions', 'assignment_completion_rate',
        'exam_score', 'attendance_rate', 'use_of_educational_tech', 'self_reported_stress_level',
        'time_spent_on_social_media', 'sleep_hours_per_night'
    ]
    
    # Normalize headers
    normalized_headers = [h.lower().replace(' ', '_').replace('(%)', '').replace('(hours/week)', '').replace('(hours)', '') for h in headers]
    
    # Check for missing required headers
    missing_headers = []
    for required in required_headers:
        if required not in normalized_headers:
            missing_headers.append(required)
    
    if missing_headers:
        errors.append(f"Missing required columns: {missing_headers}")
    
    return {
        'valid': len(errors) == 0,
        'errors': errors,
        'normalized_headers': normalized_headers
    }

def sanitize_input(value: Any) -> Any:
    """Sanitize input values"""
    if isinstance(value, str):
        # Remove potentially harmful characters
        value = re.sub(r'[<>"\']', '', value)
        # Trim whitespace
        value = value.strip()
    
    return value
