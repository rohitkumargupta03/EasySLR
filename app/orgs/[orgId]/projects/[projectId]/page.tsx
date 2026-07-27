"use client";

import { useSession } from "next-auth/react";
import { api } from "@/utils/api";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

export default function ProjectArticlesPage() {
  const { data: session } = useSession();
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const projectId = params.projectId as string;
  const orgId = params.orgId as string;

  const page = parseInt(searchParams.get("page") || "1", 10);
  const search = searchParams.get("search") || "";
  const statusFilter = searchParams.get("status") || "";

  const [searchInput, setSearchInput] = useState(search);
  const utils = api.useUtils();

  const { data, isLoading } = api.article.list.useQuery(
    {
      projectId,
      page,
      search: search || undefined,
      status: statusFilter || undefined,
    },
    { enabled: !!projectId }
  );

  const { data: project } = api.project.get.useQuery(
    { projectId },
    { enabled: !!projectId }
  );

  const updateReview = api.article.updateReview.useMutation({
    onMutate: async (newReview) => {
      // Optimistic update
      await utils.article.list.cancel();
      const prevData = utils.article.list.getData();
      
      utils.article.list.setData(
        { projectId, page, search: search || undefined, status: statusFilter || undefined },
        (old: any) => {
          if (!old) return old;
          return {
            ...old,
            items: old.items.map((item: any) =>
              item.id === newReview.articleId
                ? { ...item, review: { ...item.review, status: newReview.status } }
                : item
            ),
          };
        }
      );
      return { prevData };
    },
    onError: (err, newReview, context) => {
      utils.article.list.setData(
        { projectId, page, search: search || undefined, status: statusFilter || undefined },
        context?.prevData
      );
    },
    onSettled: () => {
      utils.article.list.invalidate();
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchInput) params.set("search", searchInput);
    else params.delete("search");
    params.set("page", "1");
    router.push(`?${params.toString()}`);
  };

  const handleStatusFilter = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status) params.set("status", status);
    else params.delete("status");
    params.set("page", "1");
    router.push(`?${params.toString()}`);
  };

  if (!session) return null;

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <Link href="/" className="text-sm text-blue-600 hover:underline mb-2 inline-block">
            &larr; Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">
            {project?.name || "Loading Project..."}
          </h1>
        </div>
        <Link
          href={`/orgs/${orgId}/projects/${projectId}/import`}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
        >
          Import Articles
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex flex-wrap gap-4 justify-between items-center bg-gray-50 dark:bg-gray-800/50">
          <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
            <input
              type="text"
              placeholder="Search by title or author..."
              className="border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 dark:text-gray-100 rounded-md px-3 py-1.5 text-sm w-full md:w-64 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit" className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 px-3 py-1.5 rounded-md text-sm font-medium dark:text-gray-100">
              Search
            </button>
          </form>

          <div className="flex gap-2 items-center">
            <span className="text-sm text-gray-500 dark:text-gray-400">Filter:</span>
            <select
              className="border border-gray-300 dark:border-gray-700 rounded-md px-3 py-1.5 text-sm bg-white dark:bg-gray-950 dark:text-gray-100 focus:outline-none"
              value={statusFilter}
              onChange={(e) => handleStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="UNREVIEWED">Unreviewed</option>
              <option value="INCLUDE">Include</option>
              <option value="EXCLUDE">Exclude</option>
              <option value="MAYBE">Maybe</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-sm">
                <th className="p-4 border-b dark:border-gray-700 font-medium w-16">PMID/DOI</th>
                <th className="p-4 border-b dark:border-gray-700 font-medium">Article Details</th>
                <th className="p-4 border-b dark:border-gray-700 font-medium w-48">Decision</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={3} className="p-8 text-center text-gray-500 dark:text-gray-400">
                    Loading articles...
                  </td>
                </tr>
              ) : data?.items.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-12 text-center text-gray-500 dark:text-gray-400">
                    <div className="text-lg mb-2">No articles found.</div>
                    {search || statusFilter ? (
                      <p>Try clearing your filters.</p>
                    ) : (
                      <p>Click "Import Articles" to upload an Excel file.</p>
                    )}
                  </td>
                </tr>
              ) : (
                data?.items.map((article) => (
                  <tr key={article.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="p-4 align-top text-sm">
                      {article.pmid && <div className="font-mono text-gray-500 dark:text-gray-400">PMID: {article.pmid}</div>}
                      {article.doi && <div className="font-mono text-gray-500 dark:text-gray-400 mt-1">DOI: {article.doi}</div>}
                    </td>
                    <td className="p-4 align-top">
                      <div className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{article.title}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">{article.authors}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-500 flex gap-3">
                        {article.journal && <span>{article.journal}</span>}
                        {article.publicationYear && <span>{article.publicationYear}</span>}
                      </div>
                    </td>
                    <td className="p-4 align-top">
                      <select
                        className={`w-full border rounded-md px-3 py-1.5 text-sm font-medium focus:outline-none ${
                          !article.review || article.review.status === "UNREVIEWED"
                            ? "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300"
                            : article.review.status === "INCLUDE"
                            ? "bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-800 text-green-800 dark:text-green-400"
                            : article.review.status === "EXCLUDE"
                            ? "bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-800 text-red-800 dark:text-red-400"
                            : "bg-yellow-100 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-800 text-yellow-800 dark:text-yellow-400"
                        }`}
                        value={article.review?.status || "UNREVIEWED"}
                        onChange={(e) =>
                          updateReview.mutate({
                            projectId,
                            articleId: article.id,
                            status: e.target.value,
                          })
                        }
                      >
                        <option value="UNREVIEWED">Unreviewed</option>
                        <option value="INCLUDE">✅ Include</option>
                        <option value="EXCLUDE">❌ Exclude</option>
                        <option value="MAYBE">⚠️ Maybe</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              Showing page {page} of {data.totalPages} ({data.totalCount} total)
            </span>
            <div className="flex gap-2">
              <Link
                href={page > 1 ? `?page=${page - 1}&search=${search}&status=${statusFilter}` : "#"}
                className={`px-3 py-1.5 rounded border ${page > 1 ? "bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-200" : "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 pointer-events-none"}`}
              >
                Previous
              </Link>
              <Link
                href={page < data.totalPages ? `?page=${page + 1}&search=${search}&status=${statusFilter}` : "#"}
                className={`px-3 py-1.5 rounded border ${page < data.totalPages ? "bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-200" : "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 pointer-events-none"}`}
              >
                Next
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
