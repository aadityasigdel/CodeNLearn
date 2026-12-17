/* eslint-disable react/prop-types */
import Field from "./Field";

export default function TextArea({ rows = 4, ...props }) {
    return <Field as="textarea" rows={rows} {...props} />;
}
