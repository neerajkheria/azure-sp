pipeline {
  agent { label 'worker01' }
  environment {
    RESOURCE_GROUP = 'myResourceGroup'            
    WEBAPP_NAME = 'demo-web-app-25'             
    PACKAGE_NAME = 'package.zip'
  }
  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Install dependencies') {
      steps {
        sh 'npm install'
      }
    }

    stage('Test') {
      steps {
        sh 'npm test'
      }
    }

    stage('Build (optional)') {
      steps {
        // add build steps if you have (webpack, babel, etc)
        sh 'echo "No build step defined" || true'
      }
    }

    stage('Package') {
      steps {
        // create zip for azure (exclude some common local files)
        sh '''
          rm -f ${PACKAGE_NAME}
          zip -r ${PACKAGE_NAME} . -x node_modules/**\\*__pycache__\\* .git\\* .vscode\\*
        '''
        archiveArtifacts artifacts: "${PACKAGE_NAME}", fingerprint: true
      }
    }

    stage('Install Azure CLI') {
      steps {
        sh '''
          # Update package index
          curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash
          az --version
        '''
  }
}

    stage('Azure Login & Deploy') {
      steps {
         // Bind the credentials you added in Jenkins
         withCredentials([
           string(credentialsId: 'AZURE_CLIENT_ID', variable: 'AZURE_CLIENT_ID'),
           string(credentialsId: 'AZURE_CLIENT_SECRET', variable: 'AZURE_CLIENT_SECRET'),
           string(credentialsId: 'AZURE_TENANT_ID', variable: 'AZURE_TENANT_ID'),
           string(credentialsId: 'AZURE_SUBSCRIPTION_ID', variable: 'AZURE_SUBSCRIPTION_ID')
         ]) {
           sh '''
             az --version
             az login --service-principal -u "$AZURE_CLIENT_ID" -p "$AZURE_CLIENT_SECRET" --tenant "$AZURE_TENANT_ID"
             az account set --subscription "$AZURE_SUBSCRIPTION_ID"
             # Deploy using zip - this pushes to the kudu engine and triggers deployment
             az webapp deployment source config-zip -g "${RESOURCE_GROUP}" -n "${WEBAPP_NAME}" --src "${PACKAGE_NAME}"
           '''
         }
      }
    }
  }

  post {
    always {
      junit testResults: '**/test-results-*.xml', allowEmptyResults: true
      // optional: cleanup
    }
    success {
      echo "Deployment succeeded: https://${env.WEBAPP_NAME}.azurewebsites.net"
    }
    failure {
      echo "Deployment failed - check console log and kudu logs"
    }
  }
}

