const About = () => {
  return (
    <main className="py-12">
      <div className="container mx-auto px-4">
        <article className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-8">About This Project</h1>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We created this full-stack serverless template to help developers jumpstart their projects
              with modern, production-ready code. Instead of spending weeks setting up authentication,
              payments, and infrastructure, you can focus on building your unique features from day one.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Technology Stack</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-3 text-primary-600">Frontend</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>React 18 with TypeScript</li>
                  <li>React Router for navigation</li>
                  <li>TailwindCSS for styling</li>
                  <li>Vite for fast development</li>
                  <li>Stripe for payments</li>
                </ul>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-3 text-primary-600">Backend</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>.NET 8 with C#</li>
                  <li>AWS Lambda Functions</li>
                  <li>DynamoDB for data storage</li>
                  <li>API Gateway</li>
                  <li>OAuth integration</li>
                </ul>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-3 text-primary-600">Infrastructure</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>AWS CDK for IaC</li>
                  <li>CloudFront for CDN</li>
                  <li>S3 for static hosting</li>
                  <li>Parameterized stacks</li>
                  <li>Multi-environment support</li>
                </ul>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-3 text-primary-600">DevOps</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>GitHub Actions CI/CD</li>
                  <li>Automated testing</li>
                  <li>Staging & production</li>
                  <li>Zero-downtime deploys</li>
                  <li>Infrastructure as code</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Key Features</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Email/password authentication with secure password hashing</li>
              <li>Google and GitHub OAuth integration</li>
              <li>Stripe subscription management for premium features</li>
              <li>Article creation and management system</li>
              <li>Contact form with email notifications</li>
              <li>Fully responsive design for all devices</li>
              <li>SEO-optimized with sitemap and robots.txt</li>
              <li>Accessible UI with semantic HTML</li>
              <li>Type-safe development with TypeScript</li>
              <li>Serverless architecture for scalability</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Get Started</h2>
            <p className="text-gray-700 leading-relaxed">
              This template is designed to be easily customizable and reusable for different projects.
              Check out our comprehensive README for instructions on running locally and deploying to
              staging and production environments.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
};

export default About;
