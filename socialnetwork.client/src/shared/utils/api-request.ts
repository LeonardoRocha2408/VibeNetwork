interface apiRequestOptions {
    endpoint: string,
    token: string | null | undefined,
    options: RequestInit
}

export async function apiRequest({endpoint, token, options}: apiRequestOptions) {
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");
    headers.set("Authorization", `Bearer ${token}`)

    const response = await fetch(`${import.meta.env.VITE_API_URL}/${endpoint}`, 
        {
            ...options,
            headers
        }
    )
    if (!response.ok)
        throw new Error(`Error HTTP: ${response.status}`);

    return await response.json();
}