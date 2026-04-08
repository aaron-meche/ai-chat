<!-- created by Aaron Meche -->
<script>
    import { db } from '$lib/data.js'
    import WritingStyleImport from './WritingStyleImport.svelte'

    let { open = $bindable() } = $props()

    // Read settings reactively from the store
    let settings = $state($db?.settings ?? {})
    db.subscribe(v => { settings = v?.settings ?? settings })

    function set(key, value) {
        db.update(d => {
            d.settings = { ...d.settings, [key]: value }
            return d
        })
    }

    // Tabs
    const tabs = [
        { id: 'params',   icon: 'fa-sliders',    label: 'Params'   },
        { id: 'presets',  icon: 'fa-layer-group', label: 'Presets'  },
        { id: 'output',   icon: 'fa-code',        label: 'Output'   },
        { id: 'writing',  icon: 'fa-pen-nib',     label: 'Writing'  },
    ]
    let activeTab = $state('params')

    // Built-in system prompt presets
    const presets = [
        {
            name: 'Default',
            desc: 'No system prompt',
            prompt: '',
        },
        {
            name: 'Concise',
            desc: 'Terse, direct answers only',
            prompt: 'Be as concise as possible. No filler words, preamble, or trailing summaries. Get to the point immediately.',
        },
        {
            name: 'Socratic',
            desc: 'Questions over direct answers',
            prompt: 'Help me think through problems by asking clarifying questions rather than giving direct answers. Guide me to the solution.',
        },
        {
            name: 'Writing Style',
            desc: 'Mirror the user\'s voice',
            prompt: 'Closely study the provided writing samples and mirror the author\'s voice, tone, vocabulary, sentence structure, and stylistic habits in all responses.',
        },
        {
            name: 'Code Review',
            desc: 'Senior engineer perspective',
            prompt: 'You are a senior software engineer doing a code review. Be direct, prioritize correctness and security, and call out anti-patterns. Suggest improvements but respect the existing architecture.',
        },
    ]

    // Handle writing samples via bindable proxy
    let writingSamples = $derived(settings.writingSamples ?? [])

    function updateSamples(newSamples) {
        set('writingSamples', newSamples)
    }
</script>

<!--  -->

<div class="right-panel {open ? 'open' : ''}">

    <div class="panel-header">
        <span>Settings</span>
        <button onclick={() => open = false} aria-label="Close panel">
            <i class="fa-solid fa-xmark"></i>
        </button>
    </div>

    <div class="tab-bar">
        {#each tabs as tab}
            <button
                class="tab {activeTab === tab.id ? 'active' : ''}"
                onclick={() => activeTab = tab.id}
                title={tab.label}
            >
                <i class="fa-solid {tab.icon}"></i>
                <span>{tab.label}</span>
            </button>
        {/each}
    </div>

    <div class="panel-content">

        <!-- ── Parameters ── -->
        {#if activeTab === 'params'}

            <div class="section">
                <div class="row">
                    <label>Temperature</label>
                    <span class="badge">{(settings.temperature ?? 0.7).toFixed(1)}</span>
                </div>
                <input
                    type="range"
                    min="0" max="2" step="0.1"
                    value={settings.temperature ?? 0.7}
                    oninput={(e) => set('temperature', parseFloat(e.target.value))}
                />
                <div class="range-ends">
                    <span>Precise</span>
                    <span>Creative</span>
                </div>
            </div>

            <div class="section">
                <label class="field-label">API Key</label>
                <input
                    class="text-field"
                    type="password"
                    placeholder="sk-ant-api03-..."
                    value={settings.apiKey ?? ''}
                    oninput={(e) => set('apiKey', e.target.value)}
                />
                <span class="hint">Stored locally. Never sent anywhere except Anthropic.</span>
            </div>

            <div class="section">
                <label class="field-label">System Prompt</label>
                <textarea
                    class="text-area"
                    placeholder="You are a helpful assistant..."
                    rows="6"
                    value={settings.systemPrompt ?? ''}
                    oninput={(e) => set('systemPrompt', e.target.value)}
                ></textarea>
            </div>

        {/if}

        <!-- ── Presets ── -->
        {#if activeTab === 'presets'}

            <div class="section">
                <label class="field-label">Quick Presets</label>
                <div class="preset-list">
                    {#each presets as preset}
                        <button
                            class="preset-card {settings.systemPrompt === preset.prompt ? 'active' : ''}"
                            onclick={() => set('systemPrompt', preset.prompt)}
                        >
                            <div class="preset-name">{preset.name}</div>
                            <div class="preset-desc">{preset.desc}</div>
                        </button>
                    {/each}
                </div>
            </div>

        {/if}

        <!-- ── Structured Output ── -->
        {#if activeTab === 'output'}

            <div class="section">
                <div class="row">
                    <label>Structured Output</label>
                    <button
                        class="toggle {settings.structuredOutput ? 'on' : ''}"
                        onclick={() => set('structuredOutput', !settings.structuredOutput)}
                        aria-label="Toggle structured output"
                    >
                        <div class="knob"></div>
                    </button>
                </div>
                <span class="hint">Forces the model to return JSON matching your schema via tool use.</span>
            </div>

            {#if settings.structuredOutput}
                <div class="section">
                    <label class="field-label">JSON Schema</label>
                    <textarea
                        class="text-area mono"
                        placeholder={'{\n  "type": "object",\n  "properties": {\n    "result": { "type": "string" }\n  }\n}'}
                        rows="12"
                        value={settings.jsonSchema ?? ''}
                        oninput={(e) => set('jsonSchema', e.target.value)}
                    ></textarea>
                </div>
            {/if}

        {/if}

        <!-- ── Writing Style ── -->
        {#if activeTab === 'writing'}

            <div class="section">
                <label class="field-label">Writing Samples</label>
                <span class="hint">
                    Upload previous writing (.txt, .md) so the AI can study and replicate your voice, tone, and style.
                    Samples are injected into the system prompt automatically.
                </span>
                <WritingStyleImport
                    samples={writingSamples}
                    onchange={(samples) => updateSamples(samples)}
                />
            </div>

        {/if}

    </div>

</div>

<!--  -->

<style lang="rue">
    .right-panel{
        width: 0;
        overflow: hidden;
        transition: width 0.22s ease;
        display: flex;
        flex-direction: column;
        border-left: solid 1pt transparent;
        flex-shrink: 0;

        .panel-header{
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0.9rem 1rem 0.5rem;
            font-size: 0.9rem;
            font-weight: 600;
            flex-shrink: 0;

            button{
                cursor: pointer;
                opacity: 0.4;
                padding: 0.25rem 0.4rem;
                border-radius: 0.3rem;
                :hover{ opacity: 1; background: var(--l1); }
            }
        }

        .tab-bar{
            display: flex;
            padding: 0 0.4rem;
            gap: 0.15rem;
            flex-shrink: 0;
            border-bottom: solid 1pt var(--l2);

            .tab{
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 0.18rem;
                flex: 1;
                padding: 0.45rem 0.25rem;
                border-radius: 0.4rem 0.4rem 0 0;
                cursor: pointer;
                font-size: 0.62rem;
                opacity: 0.35;
                transition: opacity 0.15s;

                i{ font-size: 0.85rem; }

                :hover{ opacity: 0.7; }
            }

            .tab.active{
                opacity: 1;
                color: var(--bright-accent);
                background: var(--accent-low);
            }
        }

        .panel-content{
            flex: 1;
            overflow-y: auto;
            padding: 1rem;
            display: flex;
            flex-direction: column;
            gap: 1.2rem;

            ::-webkit-scrollbar{ width: 3px; }
            ::-webkit-scrollbar-thumb{ background: var(--l3); border-radius: 2px; }

            .section{
                display: flex;
                flex-direction: column;
                gap: 0.45rem;
            }

            .row{
                display: flex;
                align-items: center;
                justify-content: space-between;
            }

            label, .field-label{
                font-size: 0.8rem;
                font-weight: 600;
                opacity: 0.65;
            }

            .badge{
                font-size: 0.78rem;
                padding: 0.08rem 0.45rem;
                background: var(--lb1);
                border-radius: 0.3rem;
            }

            .hint{
                font-size: 0.72rem;
                opacity: 0.35;
                line-height: 1.5;
            }

            input[type="range"]{
                display: block;
                width: 100%;
                accent-color: var(--accent);
                cursor: pointer;
            }

            .range-ends{
                display: flex;
                justify-content: space-between;
                font-size: 0.67rem;
                opacity: 0.3;
            }

            .text-field{
                display: block;
                width: 100%;
                padding: 0.5rem 0.7rem;
                background: var(--lb0);
                border-radius: 0.45rem;
                outline: solid 1pt var(--l2);
                font-family: Figtree;
                font-size: 0.83rem;
                box-sizing: border-box;
                transition: outline-color 0.15s;

                :focus{ outline-color: var(--lb3); }
            }

            .text-area{
                display: block;
                width: 100%;
                padding: 0.5rem 0.7rem;
                background: var(--lb0);
                border-radius: 0.45rem;
                outline: solid 1pt var(--l2);
                font-family: Figtree;
                font-size: 0.83rem;
                resize: vertical;
                box-sizing: border-box;
                line-height: 1.55;
                transition: outline-color 0.15s;

                :focus{ outline-color: var(--lb3); }
            }

            .text-area.mono{
                font-family: monospace;
                font-size: 0.75rem;
            }

            .preset-list{
                display: flex;
                flex-direction: column;
                gap: 0.35rem;

                .preset-card{
                    display: flex;
                    flex-direction: column;
                    gap: 0.15rem;
                    padding: 0.6rem 0.8rem;
                    background: var(--l1);
                    border-radius: 0.45rem;
                    cursor: pointer;
                    text-align: left;
                    transition: background 0.15s;

                    :hover{ background: var(--l2); }

                    .preset-name{
                        font-size: 0.83rem;
                        font-weight: 600;
                    }

                    .preset-desc{
                        font-size: 0.72rem;
                        opacity: 0.45;
                    }
                }

                .preset-card.active{
                    background: var(--accent-low);
                    outline: solid 1pt var(--soft-accent);

                    .preset-name{ color: var(--bright-accent); }
                }
            }

            .toggle{
                width: 2.3rem;
                height: 1.25rem;
                background: var(--l3);
                border-radius: 0.625rem;
                cursor: pointer;
                position: relative;
                transition: background 0.2s;
                flex-shrink: 0;

                .knob{
                    position: absolute;
                    width: 0.95rem;
                    height: 0.95rem;
                    background: var(--contrast);
                    border-radius: 50%;
                    top: 0.15rem;
                    left: 0.15rem;
                    transition: left 0.2s;
                }
            }

            .toggle.on{
                background: var(--accent);
                .knob{ left: 1.2rem; }
            }
        }
    }

    .right-panel.open{
        width: 19rem;
        border-left-color: var(--l2);
    }
</style>
