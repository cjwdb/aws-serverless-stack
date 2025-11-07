import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Home = () => {
  const auth = useAuth();

  return (
    <main>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold mb-6">
              Build Your Next Project Faster
            </h1>
            <p className="text-xl mb-8">
              A modern, full-stack serverless template with authentication, payments,
              and content management built-in. Start building features, not boilerplate.
            </p>
            <div className="flex gap-4">
              {!auth.isAuthenticated ? (
                <>
                  <Link
                    to="/register"
                    className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
                  >
                    Get Started
                  </Link>
                  <Link
                    to="/about"
                    className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition"
                  >
                    Learn More
                  </Link>
                </>
              ) : (
                <Link
                  to="/articles"
                  className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
                >
                  Go to Articles
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">Features</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <article className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-primary-600 text-4xl mb-4">🔐</div>
              <h3 className="text-xl font-bold mb-3">Authentication</h3>
              <p className="text-gray-600">
                Complete authentication system with email/password, Google, and GitHub OAuth.
              </p>
            </article>

            <article className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-primary-600 text-4xl mb-4">💳</div>
              <h3 className="text-xl font-bold mb-3">Payments</h3>
              <p className="text-gray-600">
                Stripe integration for subscription management and premium features.
              </p>
            </article>

            <article className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-primary-600 text-4xl mb-4">📝</div>
              <h3 className="text-xl font-bold mb-3">Content Management</h3>
              <p className="text-gray-600">
                Create, edit, and manage articles with a simple and intuitive interface.
              </p>
            </article>

            <article className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-primary-600 text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-3">Serverless</h3>
              <p className="text-gray-600">
                Built on AWS Lambda and DynamoDB for scalability and cost-effectiveness.
              </p>
            </article>

            <article className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-primary-600 text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-bold mb-3">Modern UI</h3>
              <p className="text-gray-600">
                Built with React, TypeScript, and TailwindCSS for a professional look.
              </p>
            </article>

            <article className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-primary-600 text-4xl mb-4">🚀</div>
              <h3 className="text-xl font-bold mb-3">CI/CD Ready</h3>
              <p className="text-gray-600">
                GitHub Actions workflows for automated testing and deployment.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-100 py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Get Started?</h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of developers who are building amazing applications with our template.
          </p>
          {!auth.isAuthenticated && (
            <Link
              to="/register"
              className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition inline-block"
            >
              Sign Up Now
            </Link>
          )}
        </div>
      </section>
    </main>
  );
};

export default Home;
