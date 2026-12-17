export default function SearchIndex(props: Record<string, unknown>) {
    return (
        <pre className="p-4 text-xs whitespace-pre-wrap">
            {JSON.stringify(props, null, 2)}
        </pre>
    );
}
