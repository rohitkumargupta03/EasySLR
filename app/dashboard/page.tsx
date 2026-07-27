"use client";

import { useSession } from "next-auth/react";
import { api } from "@/utils/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Folder, ArrowRight } from "lucide-react";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/sign-in");
    }
  }, [status, router]);

  const { data: orgs, isLoading } = api.org.list.useQuery(undefined, {
    enabled: status === "authenticated",
  });

  const { data: projects, isLoading: projectsLoading } = api.project.list.useQuery(undefined, {
    enabled: status === "authenticated",
  });

  if (status === "loading" || isLoading || projectsLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh]">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-gray-200 dark:bg-gray-800 rounded-xl mb-4"></div>
          <div className="text-gray-400 dark:text-gray-600 font-medium">Loading workspace...</div>
        </div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="max-w-6xl mx-auto w-full p-6 sm:p-8 lg:p-12">
      <div className="mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">
          Welcome back, {session.user?.name || session.user?.email?.split('@')[0]}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-lg">
          Here's what's happening in your research workspace.
        </p>
      </div>

      <div className="mb-8 flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <Folder className="w-6 h-6 text-blue-500" /> Your Projects
        </h2>
      </div>
      
      {projects?.length === 0 ? (
        <div className="bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Folder className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No projects found</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
            You don't belong to any projects yet. Create a new project to start importing and reviewing articles.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map((project) => (
            <Link
              key={project.id}
              href={`/orgs/${project.orgId}/projects/${project.id}`}
              className="block bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 group relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Folder className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {project.name}
              </h3>
              
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 truncate">
                ID: {project.id}
              </p>
              
              <div className="flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-4 group-hover:translate-x-0 transform duration-300">
                Open Workspace <ArrowRight className="ml-1 w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
