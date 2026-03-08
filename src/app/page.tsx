import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600">Incubest</h1>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              Sign In
            </Link>
            <Link
              href="/register?role=incubator"
              className="text-sm font-medium bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="max-w-3xl">
          <h2 className="text-5xl font-bold text-gray-900 leading-tight">
            The Operating System for
            <span className="text-indigo-600"> Startup Incubators</span>
          </h2>
          <p className="mt-6 text-xl text-gray-500 leading-relaxed">
            Stop chasing founders on WhatsApp. Stop compiling Excel reports manually.
            Get a single platform where startups report, incubators monitor, and
            everyone wins.
          </p>
          <div className="mt-10 flex gap-4">
            <Link
              href="/register?role=incubator"
              className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-base font-medium hover:bg-indigo-700 transition-colors"
            >
              Register as Incubator
            </Link>
            <Link
              href="/register"
              className="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg text-base font-medium hover:bg-gray-50 transition-colors"
            >
              Join as Startup
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-6xl mx-auto px-6">
          <h3 className="text-3xl font-bold text-gray-900 text-center">
            Two sides. One platform.
          </h3>
          <p className="mt-4 text-gray-500 text-center max-w-2xl mx-auto">
            Incubators get visibility and reporting. Startups get structure and tracking.
            Data flows automatically.
          </p>

          <div className="mt-16 grid md:grid-cols-2 gap-12">
            {/* Incubator side */}
            <div className="bg-white rounded-2xl border border-gray-200 p-8">
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h4 className="mt-4 text-xl font-semibold text-gray-900">For Incubators</h4>
              <ul className="mt-4 space-y-3 text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  Portfolio dashboard with all startup metrics at a glance
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  One-click cohort reports for donors and investors
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  Readiness scores to identify who needs help
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  Invite startups via email or CSV upload
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  Early warning system for struggling startups
                </li>
              </ul>
            </div>

            {/* Startup side */}
            <div className="bg-white rounded-2xl border border-gray-200 p-8">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h4 className="mt-4 text-xl font-semibold text-gray-900">For Startups</h4>
              <ul className="mt-4 space-y-3 text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  Track revenue, burn, runway — no Excel needed
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  Investor pipeline management
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  Funding round tracking and history
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  Compliance tracker with Indian regulations
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  Team management and milestone tracking
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h3 className="text-3xl font-bold text-gray-900">Simple pricing</h3>
          <p className="mt-4 text-gray-500">Start free. Pay when you see value.</p>

          <div className="mt-12 grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            <div className="rounded-2xl border border-gray-200 p-8 text-left">
              <h4 className="text-lg font-semibold text-gray-900">Incubator Plan</h4>
              <p className="mt-1 text-sm text-gray-500">For incubators managing cohorts</p>
              <p className="mt-6">
                <span className="text-4xl font-bold text-gray-900">&#8377;1,500</span>
                <span className="text-gray-500">/startup/month</span>
              </p>
              <ul className="mt-6 space-y-2 text-sm text-gray-600">
                <li>&#10003; Unlimited startups in cohort</li>
                <li>&#10003; Portfolio dashboard</li>
                <li>&#10003; Automated reports</li>
                <li>&#10003; Readiness scoring</li>
                <li>&#10003; CSV invite & onboarding</li>
                <li>&#10003; 30-day free trial</li>
              </ul>
              <Link
                href="/register?role=incubator"
                className="mt-8 block text-center bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                Start Free Trial
              </Link>
            </div>

            <div className="rounded-2xl border border-gray-200 p-8 text-left">
              <h4 className="text-lg font-semibold text-gray-900">Startup Plan</h4>
              <p className="mt-1 text-sm text-gray-500">For independent startups</p>
              <p className="mt-6">
                <span className="text-4xl font-bold text-gray-900">&#8377;999</span>
                <span className="text-gray-500">/month</span>
              </p>
              <ul className="mt-6 space-y-2 text-sm text-gray-600">
                <li>&#10003; Financial dashboard</li>
                <li>&#10003; Investor pipeline tracker</li>
                <li>&#10003; Compliance management</li>
                <li>&#10003; Team & milestone tracking</li>
                <li>&#10003; Funding round history</li>
                <li>&#10003; 30-day free trial</li>
              </ul>
              <Link
                href="/register"
                className="mt-8 block text-center border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Start Free Trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-gray-400">
          Incubest &mdash; Founder Readiness Infrastructure for Incubators
        </div>
      </footer>
    </div>
  );
}
