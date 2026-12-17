/* eslint-disable react/prop-types */
import Field from "./Field";

export default function Select({ controlClassName = "", children, ...props }) {
    return (
        <Field as="select" controlClassName={`min-h-11 ${controlClassName}`} {...props}>
            {children}
        </Field>
    );
}
