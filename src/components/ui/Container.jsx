/* eslint-disable react/prop-types */
// Single width + gutter rule so every page lines up with the header.
export default function Container({ as: Component = "div", className = "", ...props }) {
    return <Component {...props} className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`} />;
}
