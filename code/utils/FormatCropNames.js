export function formatCropName(name) {
    return name
        .replace(/_/g, " ")
        .replace(/\b\w/g, c => c.toUpperCase());
}



export function prettifyDiseaseName(name) {
    return name
        // remove extra crop prefix like "Corn (maize)"
        .replace(/^[A-Za-z\s()]+/, "")
        // replace underscores with spaces
        .replace(/_/g, " ")
        // remove extra spaces
        .replace(/\s+/g, " ")
        // capitalize properly
        .replace(/\b\w/g, c => c.toUpperCase())
        .trim();
}