/* eslint-disable react/prop-types */
import Field from "./Field";

export default function TextField({ controlClassName = "", ...props }) {
    return <Field as="input" controlClassName={`min-h-11 ${controlClassName}`} {...props} />;
}
