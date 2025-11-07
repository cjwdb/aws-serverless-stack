import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export interface BackendStackProps extends cdk.StackProps {
  projectName: string;
  environment: string;
  jwtSecret: string;
  stripeSecretKey: string;
  stripeWebhookSecret: string;
  frontendUrl: string;
  googleClientId?: string;
  googleClientSecret?: string;
  googleRedirectUri?: string;
  githubClientId?: string;
  githubClientSecret?: string;
  githubRedirectUri?: string;
  fromEmail?: string;
  contactEmail?: string;
}

export class BackendStack extends cdk.Stack {
  public readonly api: apigateway.RestApi;
  public readonly lambdaFunction: lambda.Function;

  constructor(scope: Construct, id: string, props: BackendStackProps) {
    super(scope, id, props);

    const {
      projectName,
      environment,
      jwtSecret,
      stripeSecretKey,
      stripeWebhookSecret,
      frontendUrl,
      googleClientId,
      googleClientSecret,
      googleRedirectUri,
      githubClientId,
      githubClientSecret,
      githubRedirectUri,
      fromEmail,
      contactEmail,
    } = props;

    // DynamoDB Tables
    const usersTable = new dynamodb.Table(this, 'UsersTable', {
      tableName: `${projectName}-${environment}-users`,
      partitionKey: { name: 'Id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: environment === 'production'
        ? cdk.RemovalPolicy.RETAIN
        : cdk.RemovalPolicy.DESTROY,
      pointInTimeRecovery: environment === 'production',
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
    });

    // Add GSI for email lookups
    usersTable.addGlobalSecondaryIndex({
      indexName: 'EmailIndex',
      partitionKey: { name: 'Email', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    const articlesTable = new dynamodb.Table(this, 'ArticlesTable', {
      tableName: `${projectName}-${environment}-articles`,
      partitionKey: { name: 'Id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: environment === 'production'
        ? cdk.RemovalPolicy.RETAIN
        : cdk.RemovalPolicy.DESTROY,
      pointInTimeRecovery: environment === 'production',
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
    });

    // Add GSI for user ID lookups
    articlesTable.addGlobalSecondaryIndex({
      indexName: 'UserIdIndex',
      partitionKey: { name: 'UserId', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Lambda function
    this.lambdaFunction = new lambda.Function(this, 'ApiFunction', {
      functionName: `${projectName}-${environment}-api`,
      runtime: lambda.Runtime.DOTNET_8,
      handler: 'Backend::Backend.Functions.Function::FunctionHandler',
      code: lambda.Code.fromAsset('../backend/bin/Release/net8.0/publish'),
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
      environment: {
        USERS_TABLE: usersTable.tableName,
        ARTICLES_TABLE: articlesTable.tableName,
        JWT_SECRET: jwtSecret,
        JWT_ISSUER: `${projectName}-${environment}`,
        STRIPE_SECRET_KEY: stripeSecretKey,
        STRIPE_WEBHOOK_SECRET: stripeWebhookSecret,
        FRONTEND_URL: frontendUrl,
        GOOGLE_CLIENT_ID: googleClientId || '',
        GOOGLE_CLIENT_SECRET: googleClientSecret || '',
        GOOGLE_REDIRECT_URI: googleRedirectUri || '',
        GITHUB_CLIENT_ID: githubClientId || '',
        GITHUB_CLIENT_SECRET: githubClientSecret || '',
        GITHUB_REDIRECT_URI: githubRedirectUri || '',
        FROM_EMAIL: fromEmail || 'noreply@example.com',
        CONTACT_EMAIL: contactEmail || 'contact@example.com',
      },
    });

    // Grant DynamoDB permissions
    usersTable.grantReadWriteData(this.lambdaFunction);
    articlesTable.grantReadWriteData(this.lambdaFunction);

    // Grant SES permissions
    this.lambdaFunction.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['ses:SendEmail', 'ses:SendRawEmail'],
        resources: ['*'],
      })
    );

    // API Gateway
    this.api = new apigateway.RestApi(this, 'Api', {
      restApiName: `${projectName}-${environment}-api`,
      description: `API for ${projectName} ${environment}`,
      deployOptions: {
        stageName: environment,
        throttlingRateLimit: 100,
        throttlingBurstLimit: 200,
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: [
          'Content-Type',
          'X-Amz-Date',
          'Authorization',
          'X-Api-Key',
          'X-Amz-Security-Token',
        ],
      },
    });

    // Lambda integration
    const integration = new apigateway.LambdaIntegration(this.lambdaFunction);

    // Add proxy resource to handle all routes
    const apiResource = this.api.root.addResource('api');
    const proxyResource = apiResource.addProxy({
      defaultIntegration: integration,
      anyMethod: true,
    });

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: this.api.url,
      description: 'API Gateway URL',
      exportName: `${projectName}-${environment}-api-url`,
    });

    new cdk.CfnOutput(this, 'ApiId', {
      value: this.api.restApiId,
      description: 'API Gateway ID',
      exportName: `${projectName}-${environment}-api-id`,
    });

    new cdk.CfnOutput(this, 'UsersTableName', {
      value: usersTable.tableName,
      description: 'Users DynamoDB table name',
      exportName: `${projectName}-${environment}-users-table`,
    });

    new cdk.CfnOutput(this, 'ArticlesTableName', {
      value: articlesTable.tableName,
      description: 'Articles DynamoDB table name',
      exportName: `${projectName}-${environment}-articles-table`,
    });

    new cdk.CfnOutput(this, 'LambdaFunctionArn', {
      value: this.lambdaFunction.functionArn,
      description: 'Lambda function ARN',
      exportName: `${projectName}-${environment}-lambda-arn`,
    });
  }
}
