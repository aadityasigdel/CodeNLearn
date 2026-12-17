/* eslint-disable react/prop-types */
export default function Card({ as: Component = "div", className = "", ...props }) {
    return (
        <Component
            {...props}
            className={`rounded-card border border-line bg-raised p-6 shadow-raised ${className}`}
        />
    );
}
