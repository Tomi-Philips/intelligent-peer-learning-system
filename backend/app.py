from flask import Flask, request, jsonify, send_file, Response
from flask_cors import CORS
import os
from dotenv import load_dotenv
import logging
from datetime import datetime

# Import our modules
from services.data_processor import DataProcessor
from services.clustering_service import ClusteringService
from services.local_storage_service import LocalStorageService
from utils.validators import validate_student_data, validate_clustering_params

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Configure CORS properly - single method to avoid duplicates
@app.after_request
def after_request(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type,Authorization,X-Requested-With'
    response.headers['Access-Control-Allow-Methods'] = 'GET,PUT,POST,DELETE,OPTIONS'
    return response

@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        response = Response()
        response.headers['Access-Control-Allow-Origin'] = '*'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type,Authorization,X-Requested-With'
        response.headers['Access-Control-Allow-Methods'] = 'GET,PUT,POST,DELETE,OPTIONS'
        return response

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize services
storage_service = LocalStorageService()
data_processor = DataProcessor()
clustering_service = ClusteringService()

@app.route('/', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Intelligent Peer Learning System API',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/submit', methods=['POST'])
def submit_student_data():
    """Submit individual student data"""
    try:
        data = request.get_json()

        # Validate input data
        validation_result = validate_student_data(data)
        if not validation_result['valid']:
            return jsonify({
                'error': 'Invalid data',
                'details': validation_result['errors']
            }), 400

        # Process and store data
        processed_data = data_processor.preprocess_single_student(data)
        student_id = storage_service.store_student_data(processed_data)

        return jsonify({
            'success': True,
            'student_id': student_id,
            'message': 'Student data submitted successfully'
        })

    except Exception as e:
        logger.error(f"Error submitting student data: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/upload-csv', methods=['POST'])
def upload_csv_data():
    """Upload student data via CSV file"""
    try:
        logger.info("CSV upload request received")

        if 'file' not in request.files:
            logger.error("No file in request")
            return jsonify({'error': 'No file provided'}), 400

        file = request.files['file']
        if file.filename == '':
            logger.error("Empty filename")
            return jsonify({'error': 'No file selected'}), 400

        if not file.filename.lower().endswith('.csv'):
            logger.error(f"Invalid file type: {file.filename}")
            return jsonify({'error': 'File must be a CSV'}), 400

        logger.info(f"Processing CSV file: {file.filename}")

        # Process CSV file
        result = data_processor.process_csv_file(file)
        logger.info(f"CSV processing result: {result.get('success', False)}")

        if result['success']:
            # Store processed data
            logger.info(f"Storing {len(result['data'])} students")
            batch_id = storage_service.store_batch_data(result['data'])

            return jsonify({
                'success': True,
                'batch_id': batch_id,
                'processed_count': result['processed_count'],
                'message': f"Successfully uploaded {result['processed_count']} students",
                'warnings': result.get('errors') if result.get('errors') else None
            })
        else:
            logger.error(f"CSV processing failed: {result['errors']}")
            return jsonify({
                'error': 'CSV processing failed',
                'details': result['errors']
            }), 400

    except Exception as e:
        logger.error(f"Error uploading CSV: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Internal server error: {str(e)}'}), 500

@app.route('/api/cluster', methods=['POST'])
def create_clusters():
    """Execute hierarchical clustering"""
    try:
        logger.info("=== CLUSTERING REQUEST RECEIVED ===")

        # Get request data
        params = request.get_json()
        logger.info(f"Request params: {params}")

        # Validate clustering parameters
        logger.info("Validating parameters...")
        validation_result = validate_clustering_params(params)
        logger.info(f"Validation result: {validation_result}")

        if not validation_result['valid']:
            logger.error(f"Parameter validation failed: {validation_result['errors']}")
            return jsonify({
                'error': 'Invalid parameters',
                'details': validation_result['errors']
            }), 400

        # Get student data
        logger.info("Getting student data...")
        all_students = storage_service.get_students()
        logger.info(f"All students loaded: {len(all_students)}")

        # Filter students with complete data (must have performance_score)
        students_data = [s for s in all_students if 'performance_score' in s and s['performance_score'] is not None]
        logger.info(f"Complete students: {len(students_data)}")

        if len(students_data) < 2:
            logger.error("Insufficient complete student data")
            return jsonify({
                'error': 'Insufficient data',
                'message': f'At least 2 complete students required. Found {len(students_data)} complete out of {len(all_students)} total.'
            }), 400

        # Perform clustering
        logger.info("Starting clustering...")
        clustering_result = clustering_service.perform_clustering(
            students_data,
            params
        )
        logger.info(f"Clustering completed. Groups: {len(clustering_result.get('groups', {}))}")

        # Store results
        logger.info("Storing results...")
        result_id = storage_service.store_clustering_result(clustering_result)
        logger.info(f"Results stored with ID: {result_id}")

        response_data = {
            'success': True,
            'result_id': result_id,
            'groups': clustering_result['groups'],
            'metrics': clustering_result['metrics'],
            'dendrogram_path': clustering_result.get('dendrogram_path', '')
        }

        logger.info("=== CLUSTERING REQUEST SUCCESSFUL ===")
        return jsonify(response_data)

    except Exception as e:
        logger.error(f"=== CLUSTERING ERROR ===")
        logger.error(f"Error type: {type(e).__name__}")
        logger.error(f"Error message: {str(e)}")
        import traceback
        logger.error(f"Full traceback: {traceback.format_exc()}")
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500

@app.route('/api/groups', methods=['GET'])
def get_groups():
    """Get the latest clustering result (shape matches frontend expectations)"""
    try:
        results = storage_service.get_clustering_results()
        if not results:
            return jsonify({}), 200

        # Pick the most recent by created_at if available, else last item
        latest = sorted(results, key=lambda r: r.get('created_at', '' ))[-1]
        return jsonify(latest)

    except Exception as e:
        logger.error(f"Error getting groups: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/groups/<result_id>', methods=['GET'])
def get_specific_groups(result_id):
    """Get specific clustering result by ID"""
    try:
        result = storage_service.get_clustering_result(result_id)
        if result:
            return jsonify(result)
        else:
            return jsonify({'error': 'Result not found'}), 404

    except Exception as e:
        logger.error(f"Error getting specific groups: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/dendrogram/<result_id>', methods=['GET'])
def get_dendrogram(result_id):
    """Get dendrogram image for specific clustering result"""
    try:
        # For now, return a placeholder response
        # TODO: Implement dendrogram generation and storage
        return jsonify({'error': 'Dendrogram feature not implemented yet'}), 501

    except Exception as e:
        logger.error(f"Error getting dendrogram: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/students', methods=['GET'])
def get_students():
    """Get all students data"""
    try:
        students = storage_service.get_students()
        return jsonify({
            'students': students,
            'count': len(students)
        })
    except Exception as e:
        logger.error(f"Error getting students: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/students/<student_id>', methods=['DELETE'])
def delete_student(student_id):
    """Delete a student by ID"""
    try:
        deleted = storage_service.delete_student(student_id)
        if deleted:
            return jsonify({'success': True})
        else:
            return jsonify({'error': 'Student not found'}), 404
    except Exception as e:
        logger.error(f"Error deleting student: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    """Get system analytics and statistics"""
    try:
        analytics = storage_service.get_analytics_data()
        return jsonify(analytics)

    except Exception as e:
        logger.error(f"Error getting analytics: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/template/csv', methods=['GET'])
def download_csv_template():
    """Download CSV template for student data"""
    try:
        # Create CSV template with headers and sample data (using correct column names)
        template_data = [
            {
                'name': 'John Doe',
                'age': 20,
                'gender': 'male',
                'study_hours_per_week': 25,
                'preferred_learning_style': 'visual',
                'online_courses_completed': 5,
                'participation_in_discussions': 'yes',
                'assignment_completion_rate': 85,
                'exam_score': 78,
                'attendance_rate': 90,
                'use_of_educational_tech': 'yes',
                'self_reported_stress_level': 'medium',
                'time_spent_on_social_media': 15,
                'sleep_hours_per_night': 7
            },
            {
                'name': 'Jane Smith',
                'age': 19,
                'gender': 'female',
                'study_hours_per_week': 30,
                'preferred_learning_style': 'auditory',
                'online_courses_completed': 8,
                'participation_in_discussions': 'yes',
                'assignment_completion_rate': 92,
                'exam_score': 85,
                'attendance_rate': 95,
                'use_of_educational_tech': 'yes',
                'self_reported_stress_level': 'low',
                'time_spent_on_social_media': 10,
                'sleep_hours_per_night': 8
            },
            {
                'name': 'Mike Johnson',
                'age': 21,
                'gender': 'male',
                'study_hours_per_week': 20,
                'preferred_learning_style': 'kinesthetic',
                'online_courses_completed': 3,
                'participation_in_discussions': 'no',
                'assignment_completion_rate': 75,
                'exam_score': 70,
                'attendance_rate': 80,
                'use_of_educational_tech': 'no',
                'self_reported_stress_level': 'high',
                'time_spent_on_social_media': 25,
                'sleep_hours_per_night': 6
            }
        ]

        # Create CSV content
        import io
        import csv
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=template_data[0].keys())
        writer.writeheader()
        writer.writerows(template_data)

        # Create response
        from flask import Response
        response = Response(
            output.getvalue(),
            mimetype='text/csv',
            headers={'Content-Disposition': 'attachment; filename=student_data_template.csv'}
        )

        logger.info("CSV template downloaded")
        return response

    except Exception as e:
        logger.error(f"Error generating CSV template: {str(e)}")
        return jsonify({'error': 'Failed to generate template'}), 500




@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    # Create necessary directories
    os.makedirs('static/dendrograms', exist_ok=True)
    os.makedirs('uploads', exist_ok=True)

    # Run the app
    app.run(debug=True, host='0.0.0.0', port=5000)
