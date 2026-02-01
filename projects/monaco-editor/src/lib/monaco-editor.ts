import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  forwardRef,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  booleanAttribute,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import * as monaco from 'monaco-editor';

export type EditorOptions = monaco.editor.IStandaloneEditorConstructionOptions;
export type Editor = monaco.editor.IStandaloneCodeEditor;

@Component({
  selector: 'qb-monaco-editor',
  standalone: true,
  imports: [],
  template: `<div #editorContainer class="editor-container"></div>`,
  styles: `
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    .editor-container {
      width: 100%;
      height: 100%;
    }
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MonacoEditor),
      multi: true,
    },
  ],
})
export class MonacoEditor implements AfterViewInit, OnChanges, OnDestroy, ControlValueAccessor {
  @ViewChild('editorContainer', { static: true }) editorContainer!: ElementRef<HTMLDivElement>;

  @Input() language = 'typescript';
  @Input() options: EditorOptions = {};
  @Input({ transform: booleanAttribute }) readOnly = false;

  @Output() editorInit = new EventEmitter<Editor>();
  @Output() valueChange = new EventEmitter<string>();

  private editor: Editor | null = null;
  private value = '';
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.initEditor();
  }

  ngOnDestroy(): void {
    this.disposeEditor();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.editor) {
      return;
    }

    if (changes['language'] && !changes['language'].firstChange) {
      const model = this.editor.getModel();
      if (model) {
        monaco.editor.setModelLanguage(model, this.language);
      }
    }

    if (changes['readOnly'] && !changes['readOnly'].firstChange) {
      this.editor.updateOptions({ readOnly: this.readOnly });
    }

    if (changes['options'] && !changes['options'].firstChange) {
      this.editor.updateOptions(this.options);
    }
  }

  writeValue(value: string): void {
    this.value = value || '';
    if (this.editor) {
      const currentValue = this.editor.getValue();
      if (currentValue !== this.value) {
        this.editor.setValue(this.value);
      }
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (this.editor) {
      this.editor.updateOptions({ readOnly: isDisabled });
    }
  }

  getEditor(): Editor | null {
    return this.editor;
  }

  layout(): void {
    this.editor?.layout();
  }

  focus(): void {
    this.editor?.focus();
  }

  private initEditor(): void {
    this.ngZone.runOutsideAngular(() => {
      const mergedOptions: EditorOptions = {
        value: this.value,
        language: this.language,
        theme: 'vs-dark',
        readOnly: this.readOnly,
        automaticLayout: true,
        ...this.options,
      };

      this.editor = monaco.editor.create(this.editorContainer.nativeElement, mergedOptions);

      this.editor.onDidChangeModelContent(() => {
        const newValue = this.editor!.getValue();
        if (newValue !== this.value) {
          this.value = newValue;
          this.ngZone.run(() => {
            this.onChange(newValue);
            this.valueChange.emit(newValue);
          });
        }
      });

      this.editor.onDidBlurEditorWidget(() => {
        this.ngZone.run(() => {
          this.onTouched();
        });
      });

      this.ngZone.run(() => {
        this.editorInit.emit(this.editor!);
      });
    });
  }

  private disposeEditor(): void {
    if (this.editor) {
      this.editor.dispose();
      this.editor = null;
    }
  }
}
