'use strict';

const DEFAULT_SCENARIO = Object.freeze({
  schemaVersion: 1,
  scenarioId: 'default-in-progress-level-6',
  levelIndex: 5,
  randomSeed: 18,
  currentPlayableLevelIndex: 5,
  commandMode: 'success',
  saveMode: 'success',
});

module.exports = Editor.Panel.define({
  template: `
    <section class="gearbox-lab">
      <h2>Gearbox Lab</h2>
      <p>Thin controls for the production Gearbox runtime bridge.</p>
      <div class="row">
        <ui-button id="state">State</ui-button>
        <ui-button id="previous">Previous</ui-button>
        <ui-button id="next">Next</ui-button>
      </div>
      <div class="row">
        <ui-input id="level" value="5"></ui-input>
        <ui-button id="select">Select</ui-button>
      </div>
      <div class="row">
        <ui-button id="challenge" class="primary">Challenge</ui-button>
        <ui-button id="cancel">Cancel</ui-button>
        <ui-button id="reset">Reset</ui-button>
      </div>
      <label for="scenario">Scenario JSON</label>
      <textarea id="scenario"></textarea>
      <ui-button id="loadScenario">Load scenario</ui-button>
      <pre id="output"></pre>
    </section>
  `,
  style: `
    .gearbox-lab {
      box-sizing: border-box;
      padding: 12px;
      height: 100%;
      overflow: auto;
    }
    h2 { margin: 0 0 4px; }
    p { opacity: 0.72; margin: 0 0 12px; }
    .row { display: flex; gap: 8px; margin-bottom: 8px; }
    .row > * { flex: 1; }
    label { display: block; margin: 12px 0 4px; }
    textarea {
      box-sizing: border-box;
      width: 100%;
      min-height: 150px;
      resize: vertical;
      font-family: monospace;
    }
    #loadScenario { width: 100%; margin-top: 8px; }
    #output {
      box-sizing: border-box;
      min-height: 180px;
      padding: 8px;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      background: var(--color-normal-fill-emphasis);
    }
  `,
  $: {
    state: '#state',
    previous: '#previous',
    next: '#next',
    level: '#level',
    select: '#select',
    challenge: '#challenge',
    cancel: '#cancel',
    reset: '#reset',
    scenario: '#scenario',
    loadScenario: '#loadScenario',
    output: '#output',
  },
  methods: {
    async invoke(method, args = []) {
      try {
        const result = await Editor.Message.request(
          'scene',
          'execute-scene-script',
          {
            name: 'gearbox-lab',
            method,
            args,
          },
        );
        this.$.output.textContent = JSON.stringify(result, null, 2);
      } catch (error) {
        this.$.output.textContent = JSON.stringify({
          error: error instanceof Error ? error.message : String(error),
        }, null, 2);
      }
    },
  },
  ready() {
    this.$.scenario.value = JSON.stringify(DEFAULT_SCENARIO, null, 2);
    this.$.state.addEventListener('confirm', () => this.invoke('state'));
    this.$.previous.addEventListener('confirm', () => this.invoke('previous'));
    this.$.next.addEventListener('confirm', () => this.invoke('next'));
    this.$.select.addEventListener('confirm', () => {
      this.invoke('select', [Number(this.$.level.value)]);
    });
    this.$.challenge.addEventListener(
      'confirm',
      () => this.invoke('challenge'),
    );
    this.$.cancel.addEventListener('confirm', () => this.invoke('cancel'));
    this.$.reset.addEventListener('confirm', () => this.invoke('reset'));
    this.$.loadScenario.addEventListener('confirm', () => {
      try {
        this.invoke('loadScenario', [JSON.parse(this.$.scenario.value)]);
      } catch (error) {
        this.$.output.textContent = JSON.stringify({
          error: error instanceof Error ? error.message : String(error),
        }, null, 2);
      }
    });
  },
});
