import CourseSidebar from "../components/learning/CourseSidebar";
import { PYTHON_FUNDAMENTALS_COURSE } from "../data/courses/pythonFundamentals";

export default function PyNav() {
    return <CourseSidebar course={PYTHON_FUNDAMENTALS_COURSE} basePath="/python" />;
}
