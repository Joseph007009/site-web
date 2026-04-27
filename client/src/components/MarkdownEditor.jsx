import { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bold, Italic, Code, Heading2, Link2, Image, List, Columns } from 'lucide-react';
import CodeBlock from './CodeBlock.jsx';

const ToolbarBtn = ({ onClick, title, children }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className="p-1.5 text-gray-400 hover:text-cyan-400 hover:bg-gray-700 rounded transition-colors"
  >
    {children}
  </button>
);

export default function MarkdownEditor({ value, onChange, placeholder = 'Write your content in Markdown...' }) {
  const [preview, setPreview] = useState(false);

  const insert = useCallback(
    (before, after = '', defaultText = 'text') => {
      const textarea = document.getElementById('md-editor');
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selected = value.slice(start, end) || defaultText;
      const newValue = value.slice(0, start) + before + selected + after + value.slice(end);
      onChange(newValue);
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
      }, 0);
    },
    [value, onChange]
  );

  const toolbarActions = [
    { icon: <Bold className="w-4 h-4" />, title: 'Bold', action: () => insert('**', '**', 'bold text') },
    { icon: <Italic className="w-4 h-4" />, title: 'Italic', action: () => insert('_', '_', 'italic text') },
    { icon: <Code className="w-4 h-4" />, title: 'Inline code', action: () => insert('`', '`', 'code') },
    { icon: <Heading2 className="w-4 h-4" />, title: 'Heading', action: () => insert('\n## ', '', 'Heading') },
    { icon: <Link2 className="w-4 h-4" />, title: 'Link', action: () => insert('[', '](url)', 'link text') },
    { icon: <Image className="w-4 h-4" />, title: 'Image', action: () => insert('![', '](image-url)', 'alt text') },
    { icon: <List className="w-4 h-4" />, title: 'List', action: () => insert('\n- ', '', 'List item') },
    {
      icon: <Code className="w-4 h-4 opacity-70" />,
      title: 'Code block',
      action: () => insert('\n```\n', '\n```', 'code here'),
    },
  ];

  return (
    <div className="border border-gray-700 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between bg-gray-800 border-b border-gray-700 px-3 py-1.5">
        <div className="flex items-center gap-0.5">
          {toolbarActions.map((action, i) => (
            <ToolbarBtn key={i} onClick={action.action} title={action.title}>
              {action.icon}
            </ToolbarBtn>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPreview(!preview)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-colors ${
            preview
              ? 'bg-cyan-500/20 text-cyan-400'
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <Columns className="w-3.5 h-3.5" />
          {preview ? 'Editor' : 'Preview'}
        </button>
      </div>

      {/* Content */}
      {!preview ? (
        <textarea
          id="md-editor"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-gray-900 text-gray-100 p-4 min-h-[400px] font-mono text-sm focus:outline-none resize-y"
        />
      ) : (
        <div className="bg-gray-900 p-4 min-h-[400px] overflow-auto">
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline && match ? (
                    <CodeBlock language={match[1]} code={String(children).replace(/\n$/, '')} />
                  ) : (
                    <code className="bg-gray-800 px-1.5 py-0.5 rounded text-cyan-300 text-sm" {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {value || '*Nothing to preview yet...*'}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
