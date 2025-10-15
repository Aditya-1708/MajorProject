import { useEffect, useState } from "react";
import api from "../api";

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [file, setFile] = useState(null);

  const loadFiles = async () => {
    try {
      const { data } = await api.get("/files");
      setFiles(data);
    } catch (error) {
      console.error("Failed to load files:", error);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a file first");
      return;
    }

    console.log("Uploading file:", file); // <--- debug
    const formData = new FormData();
    formData.append("file", file);

    await api.post("/files/upload", formData);
    setFile(null);
    loadFiles();
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  useEffect(() => {
    loadFiles();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">My Drive</h1>
        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      <form onSubmit={handleUpload} className="mb-6 flex items-center gap-3">
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Upload
        </button>
      </form>

      <div className="bg-white p-6 rounded-lg shadow">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left p-2">Filename</th>
              <th className="text-left p-2">Size</th>
              <th className="text-left p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {files.map((f) => (
              <tr key={f.id} className="border-b">
                <td className="p-2">{f.filename}</td>
                <td className="p-2">{(f.size / 1024).toFixed(2)} KB</td>
                <td className="p-2">
                  <a
                    href={api.defaults.baseURL + "/files/download/" + f.id}
                    className="text-blue-600"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Download
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
