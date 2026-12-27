
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type Resource = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  subject: string | null;
  branch: string | null;
  semester: string | null;
  file_path: string;
  file_name: string;
  uploader_id: string;
  created_at: string;
};

const categories = [
  "All Resources",
  "Notes",
  "Question Papers",
  "Question Banks",
  "Assignments",
  "Practicals",
];

export default function Home() {
  const supabase = createClient();
  const router = useRouter();

  const [resources, setResources] = useState<Resource[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Resources");
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPage() {
      const { data: authData } = await supabase.auth.getUser();
      setUser(authData.user);

      const { data, error } = await supabase
        .from("resources")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setResources((data || []) as Resource[]);
      }

      setLoading(false);
    }

    loadPage();
  }, []);

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const matchesCategory =
        category === "All Resources" ||
        resource.category.toLowerCase() === category.toLowerCase();

      const text = [
        resource.title,
        resource.description,
        resource.category,
        resource.subject,
        resource.branch,
        resource.semester,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesCategory && text.includes(search.toLowerCase());
    });
  }, [resources, search, category]);

  async function downloadResource(resource: Resource) {
    if (!user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase.storage
      .from("campusvault-files")
      .createSignedUrl(resource.file_path, 60);

    if (error) {
      alert("Unable to download file: " + error.message);
      return;
    }

    window.open(data.signedUrl, "_blank");
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-950/95">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-bold text-blue-400">
            CampusVault<span className="text-white">.</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-5 text-sm text-slate-300">
            <Link href="/" className="hover:text-blue-400">
              Explore
            </Link>
            <Link href="/chat" className="hover:text-blue-400">
              AI Assistant
            </Link>

            {user ? (
              <>
                <span className="text-slate-400">
                  {user.user_metadata?.full_name || user.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-red-400 hover:text-red-300"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:text-blue-400">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-lg text-white"
                >
                  Join CampusVault
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 pt-20 pb-16 text-center">
        <p className="text-blue-400 font-semibold mb-4">
          YOUR ACADEMIC KNOWLEDGE COMMUNITY
        </p>

        <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
          All your study materials.
          <br />
          <span className="text-blue-400">One place.</span>
        </h1>

        <p className="max-w-2xl mx-auto text-slate-400 text-lg mb-10">
          Discover notes, question papers, assignments and practical
          files shared by students. Stop searching through endless
          WhatsApp messages.
        </p>

        <div className="max-w-2xl mx-auto flex gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subjects, notes, question papers..."
            className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-xl px-5 py-4 outline-none focus:border-blue-500"
          />

          <button
            onClick={() => {
              document.getElementById("resources")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
            className="bg-blue-600 hover:bg-blue-700 px-6 rounded-xl font-semibold"
          >
            Search
          </button>
        </div>

        <div className="mt-8 flex justify-center gap-4 flex-wrap">
          <Link
            href={user ? "/upload" : "/login"}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold"
          >
            + Upload Resources
          </Link>

          <Link
            href="/chat"
            className="border border-slate-700 hover:bg-slate-900 px-6 py-3 rounded-xl"
          >
            Ask CampusVault AI
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: "📚", title: "Study Notes", category: "Notes" },
            { icon: "📝", title: "Question Papers", category: "Question Papers" },
            { icon: "📖", title: "Question Banks", category: "Question Banks" },
            { icon: "💻", title: "Practicals", category: "Practicals" },
          ].map((item) => (
            <button
              key={item.title}
              onClick={() => {
                setCategory(item.category);
                document.getElementById("resources")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="bg-slate-900 border border-slate-800 hover:border-blue-500 rounded-xl p-6 text-left transition"
            >
              <span className="text-3xl">{item.icon}</span>
              <h3 className="font-semibold mt-3">{item.title}</h3>
              <p className="text-sm text-slate-500 mt-1">
                Explore resources
              </p>
            </button>
          ))}
        </div>
      </section>

      <section
        id="resources"
        className="max-w-7xl mx-auto px-6 py-16"
      >
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold">Explore Resources</h2>
            <p className="text-slate-400 mt-2">
              Find useful academic materials shared by students.
            </p>
          </div>

          <span className="text-sm text-slate-400">
            {filteredResources.length} resources found
          </span>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-4 mb-6">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm ${
                category === item
                  ? "bg-blue-600 text-white"
                  : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-blue-500"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-slate-400 py-12 text-center">
            Loading resources...
          </p>
        ) : error ? (
          <p className="text-red-400 py-12 text-center">
            Unable to load resources: {error}
          </p>
        ) : filteredResources.length === 0 ? (
          <div className="text-center bg-slate-900 border border-slate-800 rounded-2xl py-16 px-5">
            <div className="text-5xl mb-5">📂</div>
            <h3 className="text-xl font-semibold mb-2">
              No resources found yet
            </h3>
            <p className="text-slate-400 mb-6">
              {search
                ? "Try another search term or category."
                : "Be one of the first students to share academic resources."}
            </p>
            <Link
              href={user ? "/upload" : "/register"}
              className="inline-block bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg"
            >
              Share a Resource
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredResources.map((resource) => (
              <article
                key={resource.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-blue-500 transition"
              >
                <div className="flex justify-between items-center gap-3 mb-5">
                  <span className="text-xs bg-blue-950 text-blue-300 px-3 py-1 rounded-full">
                    {resource.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(resource.created_at).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-lg font-semibold mb-2">
                  {resource.title}
                </h3>

                <p className="text-sm text-slate-400 mb-4 line-clamp-3">
                  {resource.description || "No description provided."}
                </p>

                <div className="text-xs text-slate-500 space-y-1 mb-5">
                  {resource.subject && <p>Subject: {resource.subject}</p>}
                  {resource.branch && <p>Branch: {resource.branch}</p>}
                  {resource.semester && <p>Semester: {resource.semester}</p>}
                  <p>Uploaded by: {resource.uploader_id.slice(0, 8)}...</p>
                </div>

                <button
                  onClick={() => downloadResource(resource)}
                  className="w-full bg-blue-600 hover:bg-blue-700 rounded-lg py-3 font-semibold"
                >
                  Download PDF ↓
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-slate-800 py-8 text-center text-slate-500 text-sm">
        © {new Date().getFullYear()} CampusVault. Built for students, powered by students.
      </footer>
    </main>
  );
}
