# Full-Stack Serverless Project Template

A production-ready, full-stack serverless web application template built with React, .NET 8, and AWS. This template provides a complete foundation for building modern web applications with authentication, payments, and content management.

## Features

### Frontend
- **React 18** with TypeScript
- **React Router** for navigation
- **TailwindCSS** for styling
- **Vite** for fast development
- Professional, responsive design
- SEO optimized (sitemap.xml, robots.txt)
- Accessible UI with semantic HTML

### Backend
- **.NET 8** with C# on AWS Lambda
- **DynamoDB** for data storage
- **API Gateway** for REST APIs
- Serverless architecture for scalability

### Authentication
- Email/password registration and login
- Google OAuth integration (ready to configure)
- GitHub OAuth integration (ready to configure)
- JWT-based authentication
- Secure password hashing with BCrypt

### Payments
- **Stripe** integration for subscriptions
- Premium plan support
- Webhook handling for subscription updates

### Content Management
- Create, read, update, and delete articles
- User-specific article management
- Rich text content support

### DevOps
- **GitHub Actions** CI/CD pipelines
- **AWS CDK** for infrastructure as code
- Parameterized stacks for multi-environment deployments
- Automated testing and deployment

## Project Structure

```
aws-serverless-stack/
├── frontend/                    # React frontend application
│   ├── src/
│   │   ├── components/         # Reusable React components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API service layer
│   │   ├── hooks/             # Custom React hooks
│   │   ├── types/             # TypeScript type definitions
│   │   └── utils/             # Utility functions
│   ├── public/                # Static assets
│   └── package.json
│
├── backend/                     # .NET 8 Lambda functions
│   ├── src/
│   │   ├── Functions/         # Lambda function handlers
│   │   ├── Models/            # Data models and DTOs
│   │   ├── Services/          # Business logic services
│   │   └── Repositories/      # Data access layer
│   └── Backend.csproj
│
├── infrastructure/              # AWS CDK infrastructure
│   ├── frontend-stack/        # Frontend infrastructure (S3, CloudFront)
│   ├── backend-stack/         # Backend infrastructure (Lambda, API Gateway, DynamoDB)
│   └── bin/                   # CDK app entry point
│
└── .github/
    └── workflows/             # GitHub Actions CI/CD pipelines
```

## Prerequisites

- **Node.js** 18 or higher
- **.NET 8 SDK**
- **AWS CLI** configured with appropriate credentials
- **AWS CDK** (`npm install -g aws-cdk`)
- **Git**
- **Stripe Account** (for payments)
- **Google Cloud Console** project (for Google OAuth, optional)
- **GitHub OAuth App** (for GitHub OAuth, optional)

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd aws-serverless-stack
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env and add your configuration
# VITE_API_BASE_URL=http://localhost:5000/api
# VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

### 3. Backend Setup

```bash
cd backend

# Restore dependencies
dotnet restore

# Build the project
dotnet build

# Run locally (requires AWS SAM CLI or similar)
# Or deploy to AWS and test
```

### 4. Infrastructure Setup

```bash
cd infrastructure

# Install dependencies
npm install

# Build the CDK app
npm run build

# Bootstrap CDK (first time only)
cdk bootstrap

# Deploy to development environment
cdk deploy fullstack-template-backend-dev fullstack-template-frontend-dev \
  --context projectName=fullstack-template \
  --context environment=dev
```

## Environment Variables

### Frontend (.env)

```bash
VITE_API_BASE_URL=https://your-api-gateway-url.execute-api.us-east-1.amazonaws.com/prod
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

### Backend (AWS Lambda Environment Variables)

These are automatically set by the CDK deployment:

- `JWT_SECRET` - Secret key for JWT token signing
- `STRIPE_SECRET_KEY` - Stripe secret key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook secret
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `GITHUB_CLIENT_ID` - GitHub OAuth client ID
- `GITHUB_CLIENT_SECRET` - GitHub OAuth client secret
- `FROM_EMAIL` - Email address for sending emails (must be verified in SES)
- `CONTACT_EMAIL` - Email address to receive contact form submissions

### Infrastructure (CDK)

Set these as environment variables before deploying:

```bash
export PROJECT_NAME=your-project-name
export JWT_SECRET=your-super-secret-jwt-key
export STRIPE_SECRET_KEY=sk_test_...
export STRIPE_WEBHOOK_SECRET=whsec_...
export GOOGLE_CLIENT_ID=...
export GOOGLE_CLIENT_SECRET=...
export GITHUB_CLIENT_ID=...
export GITHUB_CLIENT_SECRET=...
export FROM_EMAIL=noreply@yourdomain.com
export CONTACT_EMAIL=contact@yourdomain.com
```

## Deployment

### Manual Deployment

#### Deploy Backend

```bash
# Build the backend
cd backend
dotnet publish -c Release -o bin/Release/net8.0/publish

# Deploy infrastructure
cd ../infrastructure
npm run build
cdk deploy fullstack-template-backend-prod \
  --context projectName=fullstack-template \
  --context environment=prod
```

#### Deploy Frontend

```bash
# Build the frontend
cd frontend
npm run build

# Deploy infrastructure
cd ../infrastructure
cdk deploy fullstack-template-frontend-prod \
  --context projectName=fullstack-template \
  --context environment=prod
```

### Automated Deployment with GitHub Actions

The project includes GitHub Actions workflows for automated deployment:

#### Setup GitHub Secrets

Add the following secrets to your GitHub repository:

**AWS Credentials:**
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION` (default: us-east-1)

**Project Configuration:**
- `PROJECT_NAME` (default: fullstack-template)

**Backend Secrets:**
- `JWT_SECRET_dev`
- `JWT_SECRET_staging`
- `JWT_SECRET_production`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`
- `FROM_EMAIL`
- `CONTACT_EMAIL`

**Frontend Secrets:**
- `VITE_API_BASE_URL_dev`
- `VITE_API_BASE_URL_staging`
- `VITE_API_BASE_URL_production`
- `VITE_STRIPE_PUBLISHABLE_KEY`

#### Deployment Triggers

- **Automatic:** Push to `main` (production) or `develop` (staging)
- **Manual:** Use GitHub Actions "Run workflow" button

### Multi-Environment Deployment

The infrastructure is parameterized to support multiple environments:

```bash
# Development
cdk deploy fullstack-template-backend-dev fullstack-template-frontend-dev \
  --context projectName=fullstack-template \
  --context environment=dev

# Staging
cdk deploy fullstack-template-backend-staging fullstack-template-frontend-staging \
  --context projectName=fullstack-template \
  --context environment=staging

# Production
cdk deploy fullstack-template-backend-production fullstack-template-frontend-production \
  --context projectName=fullstack-template \
  --context environment=production
```

## Configuration for OAuth Providers

### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `http://localhost:3000/auth/callback/google` (development)
   - `https://your-domain.com/auth/callback/google` (production)
6. Copy Client ID and Client Secret to your environment variables

### GitHub OAuth

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Create a new OAuth App
3. Set Authorization callback URL:
   - `http://localhost:3000/auth/callback/github` (development)
   - `https://your-domain.com/auth/callback/github` (production)
4. Copy Client ID and Client Secret to your environment variables

### Stripe Setup

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Get your API keys from the Developers section
3. Set up webhook endpoint:
   - URL: `https://your-api-gateway-url.execute-api.us-east-1.amazonaws.com/prod/api/payments/webhook`
   - Events to send: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
4. Copy webhook signing secret

### Amazon SES Setup

1. Go to [Amazon SES Console](https://console.aws.amazon.com/ses/)
2. Verify your sender email address (`FROM_EMAIL`)
3. If in sandbox mode, also verify recipient email (`CONTACT_EMAIL`)
4. Request production access for sending to any email address

## Local Development

### Frontend Development Server

```bash
cd frontend
npm run dev
```

Access the application at `http://localhost:3000`

### Backend Local Testing

For local backend testing, you can use AWS SAM CLI:

```bash
cd backend
sam local start-api
```

Or deploy to a development stack and test against AWS.

## Testing

### Frontend

```bash
cd frontend
npm run lint
npm run build  # Verify build works
```

### Backend

```bash
cd backend
dotnet test
dotnet build --configuration Release
```

## Customization

This template is designed to be easily customizable for different projects:

1. **Update Project Name:** Change `PROJECT_NAME` environment variable and update references
2. **Modify Branding:** Update colors in `tailwind.config.js`
3. **Add Features:** Follow the existing patterns for services, repositories, and components
4. **Update API Routes:** Modify `backend/src/Functions/Function.cs` for new endpoints
5. **Extend Database:** Add new DynamoDB tables in `infrastructure/backend-stack/backend-stack.ts`

## Architecture

### Frontend Architecture

- **Component-based:** Reusable React components
- **Service layer:** Centralized API communication
- **Custom hooks:** Shared logic (authentication, etc.)
- **Type-safe:** Full TypeScript coverage

### Backend Architecture

- **Serverless:** AWS Lambda functions
- **Layered:** Separation of concerns (Functions → Services → Repositories)
- **Repository pattern:** Data access abstraction
- **DTOs:** Clean API contracts

### Infrastructure

- **Infrastructure as Code:** Everything defined in CDK
- **Parameterized:** Easy multi-environment deployment
- **Best practices:** Encryption, least privilege, monitoring

## Monitoring and Logs

### CloudWatch Logs

- **Lambda logs:** `/aws/lambda/fullstack-template-{environment}-api`
- **API Gateway logs:** Enabled in API Gateway console

### CloudWatch Metrics

- Lambda invocations, errors, duration
- API Gateway requests, latency, errors
- DynamoDB read/write capacity

## Cost Optimization

- **DynamoDB:** Pay-per-request billing
- **Lambda:** Pay only for execution time
- **CloudFront:** CDN caching reduces origin requests
- **S3:** Lifecycle policies for old objects

## Security Best Practices

- ✅ HTTPS enforced via CloudFront
- ✅ Secrets managed via environment variables (use AWS Secrets Manager in production)
- ✅ JWT-based authentication
- ✅ Password hashing with BCrypt
- ✅ CORS configured
- ✅ DynamoDB encryption at rest
- ✅ IAM least privilege principles

## Troubleshooting

### Frontend Build Issues

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Backend Build Issues

```bash
# Clean and rebuild
dotnet clean
dotnet restore
dotnet build
```

### CDK Deployment Issues

```bash
# Check AWS credentials
aws sts get-caller-identity

# Bootstrap CDK again
cdk bootstrap

# View CDK diff before deploying
cdk diff
```

### API Gateway CORS Issues

Ensure CORS is configured in `backend-stack.ts` and headers are set in Lambda responses.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please open a GitHub issue.

---

**Happy Coding! 🚀**
