// api/chat/+server.js
// by Aaron Meche
// Proxies streaming requests to the Claude Messages API


export async function POST({ request }) {
    const { messages, model, temperature, system, apiKey, jsonSchema, structuredOutput } = await request.json()

    if (!apiKey) {
        return new Response(JSON.stringify({ error: 'API key is required. Set it in the settings panel.' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        })
    }

    const body = {
        model,
        max_tokens: 8096,
        temperature,
        messages,
        stream: true,
    }

    if (system) {
        body.system = system
    }

    if (structuredOutput && jsonSchema) {
        try {
            body.tools = [{
                name: 'structured_output',
                description: 'Output structured data matching the provided JSON schema.',
                input_schema: JSON.parse(jsonSchema)
            }]
            body.tool_choice = { type: 'tool', name: 'structured_output' }
        } catch {
            // Invalid JSON schema — proceed without structured output
        }
    }

    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify(body),
    })

    if (!upstream.ok) {
        const err = await upstream.json()
        return new Response(JSON.stringify({ error: err.error?.message || `HTTP ${upstream.status}` }), {
            status: upstream.status,
            headers: { 'Content-Type': 'application/json' }
        })
    }

    return new Response(upstream.body, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
        }
    })
}
