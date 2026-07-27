import Link from "next/link";
import { ArrowRight, CheckCircle2, FileSpreadsheet, Users, Zap } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-950 -z-10" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] -z-10" />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-8 max-w-4xl mx-auto leading-tight">
            Systematic Literature Reviews, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Simplified.</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            EasySLR is the modern workspace for research teams. Import citations, deduplicate instantly, and review articles collaboratively with AI assistance.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/sign-up"
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-medium text-lg transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center gap-2"
            >
              Start for free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/sign-in"
              className="px-8 py-4 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 rounded-full font-medium text-lg transition-all shadow-sm"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white dark:bg-gray-950">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Why choose EasySLR?</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">Everything you need to conduct rigorous academic research.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <FileSpreadsheet className="w-6 h-6 text-blue-600" />,
                title: "Smart Excel Imports",
                desc: "Upload `.xlsx` files with PubMed IDs or DOIs. We automatically map columns and deduplicate records on the fly."
              },
              {
                icon: <Users className="w-6 h-6 text-indigo-600" />,
                title: "Collaborative Workspace",
                desc: "Create organizations, invite team members, and manage multiple research projects from a unified dashboard."
              },
              {
                icon: <Zap className="w-6 h-6 text-amber-500" />,
                title: "Lightning Fast Review",
                desc: "Optimistic UI updates mean zero waiting time when tagging articles for inclusion or exclusion."
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center mb-6 shadow-sm">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-gradient-to-br from-blue-600 to-indigo-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] opacity-20" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Ready to accelerate your research?</h2>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Join researchers worldwide who are saving hours on their literature reviews with EasySLR.
          </p>
          <Link
            href="/sign-up"
            className="px-8 py-4 bg-white text-blue-600 hover:bg-gray-50 rounded-full font-bold text-lg transition-colors inline-flex items-center gap-2 shadow-xl"
          >
            Create your free account
          </Link>
        </div>
      </section>
    </div>
  );
}
