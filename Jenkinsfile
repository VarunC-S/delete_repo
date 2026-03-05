pipeline{
    agent any

    environment{
        OPENAI_API_KEY=credentials('OPENAI_API_KEY')
        PORT='3000'
    }
    stages{
        stage('git checkout'){
            steps{
                git branch: 'main',
                url: 'https://github.com/VarunC-S/delete_repo.git'
            }
        }
        stage('build a docker image'){
            steps{
                sh 'docker build -t gpt .'
            }
        }
        stage('deploy the app'){
            steps{
                script{
                    sh """
                    docker stop gpt || true
                    docker rm gpt || true
                    docker run -d \
                    --name gpt \
                    -p 3000:3000 \
                    -e OPENAI_API_KEY=${OPENAI_API_KEY} \
                    -e PORT=${PORT} \
                    gpt
                    """
                }
            }
        }
    }
}