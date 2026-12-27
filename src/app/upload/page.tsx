
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function UploadPage() {
  const supabase = createClient();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Study Notes");
  const [subject, setSubject] = useState("");
  const [branch, setBranch] = useState("CSE (AI & ML)");
  const [semester, setSemester] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!file) {
      setMessage("Please select a PDF file.");
      return;
    }

    if (file.type !== "application/pdf") {
      setMessage("Only PDF files are allowed.");
      return;
    }

    setLoading(true);

    let uploadedFilePath = "";

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setMessage("Please log in first.");
        router.push("/login");
        return;
      }

      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${user.id}/${Date.now()}-${safeFileName}`;

      const { error: storageError } = await supabase.storage
        .from("campusvault-files")
        .upload(filePath, file);

      if (storageError) {
        throw storageError;
      }

      uploadedFilePath = filePath;

      const { error: databaseError } = await supabase
        .from("resources")
        .insert({
          title,
          description,
          category,
          subject,
          branch,
          semester,
          file_path: filePath,
          file_name: file.name,
          uploader_id: user.id,
        });

      if (databaseError) {
        throw databaseError;
      }

      setMessage("Resource uploaded successfully!");

      setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 1500);

    } catch (error) {
      console.error("CAMPUSVAULT UPLOAD ERROR:", error);

      if (uploadedFilePath) {
        await supabase.storage
          .from("campusvault-files")
          .remove([uploadedFilePath]);
      }

      const errorMessage =
        error instanceof Error
          ? error.message
          : JSON.stringify(error);

      setMessage("Upload Error: " + errorMessage);

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white">
      <div className="mx-auto max-w-2xl">

        <Link href="/" className="text-blue-400 hover:underline">
          ← Back to CampusVault
        </Link>

        <h1 className="mt-8 text-3xl font-bold">
          Upload Resource
        </h1>

        <p className="mt-2 text-slate-400">
          Share your study materials with other students.
        </p>

        <form
          onSubmit={handleUpload}
          className="mt-8 space-y-5 rounded-2xl border border-slate-700 bg-slate-900 p-6"
        >
          <div>
            <label className="mb-2 block">Resource Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Example: Engineering Mathematics Notes"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your resource..."
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            >
              <option>Study Notes</option>
              <option>Question Papers</option>
              <option>Question Banks</option>
              <option>Practicals</option>
              <option>Assignments</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block">Subject</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Example: Python Programming"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block">Branch</label>
            <input
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block">Semester</label>
            <select
              required
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            >
              <option value="">Select Semester</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
              <option value="3">Semester 3</option>
              <option value="4">Semester 4</option>
              <option value="5">Semester 5</option>
              <option value="6">Semester 6</option>
              <option value="7">Semester 7</option>
              <option value="8">Semester 8</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block">Choose PDF File</label>
            <input
              required
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
            />
          </div>

          {message && (
            <p className="rounded-lg bg-slate-800 p-3 text-sm break-words">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 p-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Uploading..." : "Upload Resource"}
          </button>

        </form>
      </div>
    </main>
  );
}
