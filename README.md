# qb-monaco-editor

An Angular wrapper component for the Monaco editor.

## Installation

```bash
npm install qb-monaco-editor monaco-editor
```

## Usage

```typescript
import { MonacoEditor } from 'qb-monaco-editor';

@Component({
  imports: [MonacoEditor],
  template: `
    <qb-monaco-editor
      [(ngModel)]="code"
      language="typescript"
      (editorInit)="onEditorReady($event)">
    </qb-monaco-editor>
  `
})
export class MyComponent {
  code = 'const x = 1;';

  onEditorReady(editor: Editor) {
    console.log('Editor ready', editor);
  }
}
```

### With Reactive Forms

```typescript
@Component({
  imports: [MonacoEditor, ReactiveFormsModule],
  template: `
    <qb-monaco-editor
      [formControl]="codeControl"
      language="javascript">
    </qb-monaco-editor>
  `
})
export class MyComponent {
  codeControl = new FormControl('');
}
```

## API

### Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `language` | `string` | `'typescript'` | Editor language mode |
| `options` | `EditorOptions` | `{}` | Monaco editor options |
| `readOnly` | `boolean` | `false` | Make editor read-only |

### Outputs

| Output | Type | Description |
|--------|------|-------------|
| `editorInit` | `Editor` | Emits when editor is initialized |
| `valueChange` | `string` | Emits on content change |

### Methods

| Method | Description |
|--------|-------------|
| `getEditor()` | Returns the Monaco editor instance |
| `layout()` | Trigger editor layout recalculation |
| `focus()` | Focus the editor |

## Development

```bash
# Install dependencies
npm install

# Build the library
npm run build qb-monaco-editor

# Run tests
npm test
```

## License

MIT
