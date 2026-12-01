import { Link } from "react-router-dom";
import PyNav from "./pyNav";

export default function PyLesson4Quiz() {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
      <PyNav />
      <div className="flex-1 p-8 bg-white shadow-lg rounded-lg m-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          Lesson 4: Error Handling Quiz
        </h1>
        <div className="bg-blue-50 border-l-4 border-blue-500 text-blue-900 p-4 rounded mb-6">
          <p className="font-semibold">Quiz Coming Soon</p>
          <p className="text-sm mt-1">
            Questions for Lesson 4 are scheduled for completion in Release R2 (Phase 3 Learning Academy).
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/python/pylesson4"
            className="px-5 py-2.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition"
          >
            Back to Lesson 4
          </Link>
          <Link
            to="/python/pylesson5"
            className="px-5 py-2.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
          >
            Proceed to Lesson 5
          </Link>
        </div>
      </div>
    </div>
  );
}
