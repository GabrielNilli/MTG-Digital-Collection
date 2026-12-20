// =================================
//  EXPORT
// =================================
export default function SearchBar() {
    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <div
                style={{
                    maxWidth: "400px",
                    margin: "2rem auto",
                    fontFamily: "sans-serif",
                }}
            >
                <input
                    type="search"
                    placeholder="Cerca una città..."
                    // value={query}
                    // onChange={(e) => setQuery(e.target.value)}
                    style={{
                        width: "100%",
                        padding: "10px",
                        fontSize: "16px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        marginBottom: "1rem",
                    }}
                />
            </div>
        </>
    );
}
