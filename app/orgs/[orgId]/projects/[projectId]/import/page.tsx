"use client";

import { useSession } from "next-auth/react";
import { api } from "@/utils/api";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { ImportPreviewReport } from "@/server/services/importService";

export default function ImportArticlesPage() {
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  
  const projectId = params.projectId as string;
  const orgId = params.orgId as string;

  const [file, setFile] = useState<File | null>(null);
  const [report, setReport] = useState<ImportPreviewReport | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const previewMutation = api.import.preview.useMutation();
  const commitMutation = api.import.commit.useMutation();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setReport(null); // Reset report on new file
    }
  };

  const handlePreview = async () => {
    if (!file) return;
    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        const result = await previewMutation.mutateAsync({
          projectId,
          fileName: file.name,
          fileBase64: base64,
        });
        setReport(result);
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      console.error(e);
      alert("Failed to preview file.");
      setIsUploading(false);
    }
  };

  const handleCommit = async () => {
    if (!file || !report) return;
    try {
      await commitMutation.mutateAsync({
        projectId,
        fileName: file.name,
        totalRows: report.valid.length + report.invalid.length + report.duplicate.length,
        validRows: report.valid,
        invalidRows: report.invalid.length,
        duplicateRows: report.duplicate.length,
      });
      router.push(`/orgs/${orgId}/projects/${projectId}`);
    } catch (e) {
      console.error(e);
      alert("Failed to commit import.");
    }
  };

  if (!session) return null;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <Link href={`/orgs/${orgId}/projects/${projectId}`} className="text-sm text-blue-600 hover:underline mb-6 inline-block">
        &larr; Back to Project
      </Link>
      
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Import Articles</h1>
      <p className="text-gray-600 mb-8">Upload a PubMed-style Excel export to add articles to this project.</p>

      {!report ? (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-8 shadow-sm">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Excel File (.xlsx)</label>
            <input
              type="file"
              accept=".xlsx"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100 border border-gray-300 dark:border-gray-700 rounded-md p-2"
            />
          </div>
          <button
            onClick={handlePreview}
            disabled={!file || isUploading || previewMutation.isPending}
            className="w-full bg-blue-600 text-white py-2 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isUploading || previewMutation.isPending ? "Analyzing File..." : "Preview Import"}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
            <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-semibold">Import Preview</h2>
              <p className="text-sm text-gray-500 mt-1">Review the results before committing the import to the database.</p>
            </div>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900 rounded-lg p-4">
                <div className="text-3xl font-bold text-green-600">{report.valid.length}</div>
                <div className="text-sm text-green-800 font-medium mt-1">Valid Rows</div>
                <div className="text-xs text-green-600 mt-1">Ready to import</div>
              </div>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900 rounded-lg p-4">
                <div className="text-3xl font-bold text-yellow-600">{report.duplicate.length}</div>
                <div className="text-sm text-yellow-800 font-medium mt-1">Duplicates</div>
                <div className="text-xs text-yellow-600 mt-1">Will be skipped</div>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900 rounded-lg p-4">
                <div className="text-3xl font-bold text-red-600">{report.invalid.length}</div>
                <div className="text-sm text-red-800 font-medium mt-1">Invalid Rows</div>
                <div className="text-xs text-red-600 mt-1">Will be skipped</div>
              </div>
            </div>

            {report.invalid.length > 0 && (
              <div className="p-6 border-t border-gray-200 dark:border-gray-800">
                <h3 className="font-medium text-red-800 dark:text-red-400 mb-3">Errors Found:</h3>
                <ul className="list-disc pl-5 space-y-2 text-sm text-red-600 dark:text-red-400">
                  {report.invalid.slice(0, 5).map((inv, idx) => (
                    <li key={idx}>
                      Row with Title: "{inv.row.Title || inv.row.title || 'Unknown'}" - {inv.errors.join(", ")}
                    </li>
                  ))}
                  {report.invalid.length > 5 && (
                    <li className="text-gray-500">...and {report.invalid.length - 5} more.</li>
                  )}
                </ul>
              </div>
            )}
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setReport(null)}
              className="flex-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 py-3 rounded-md font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel & Upload Different File
            </button>
            <button
              onClick={handleCommit}
              disabled={report.valid.length === 0 || commitMutation.isPending}
              className="flex-1 bg-blue-600 text-white py-3 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {commitMutation.isPending ? "Importing..." : `Commit ${report.valid.length} Articles`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
