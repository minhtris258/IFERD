import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  CaseUpper,
  CaseLower,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Link2,
  ImagePlus,
  Undo2,
  Redo2,
  Code,
  Eye,
  Eraser,
} from 'lucide-react';
import { uploadMedia } from '../../api/adminClient';
import { notify } from '../../utils/notify';

function transformSelectionText(mode) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return false;
  const range = sel.getRangeAt(0);
  const text = range.toString();
  if (!text) return false;

  let nextText = text;
  if (mode === 'upper') nextText = text.toLocaleUpperCase('vi-VN');
  if (mode === 'lower') nextText = text.toLocaleLowerCase('vi-VN');
  if (mode === 'title') {
    nextText = text
      .toLocaleLowerCase('vi-VN')
      .replace(/(^|\s)\S/g, (ch) => ch.toLocaleUpperCase('vi-VN'));
  }

  range.deleteContents();
  range.insertNode(document.createTextNode(nextText));
  sel.removeAllRanges();
  const newRange = document.createRange();
  newRange.setStartAfter(range.endContainer || document.body.lastChild);
  newRange.collapse(true);
  return true;
}

export default function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'Soạn nội dung bài viết như Word...',
}) {
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const [mode, setMode] = useState('visual'); // 'visual' | 'html'
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (mode !== 'visual' || !editorRef.current) return;
    if (editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value, mode]);

  const syncHtml = () => {
    if (!editorRef.current) return;
    onChange?.(editorRef.current.innerHTML);
  };

  const exec = (cmd, arg = null) => {
    if (mode !== 'visual' || !editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(cmd, false, arg);
    syncHtml();
  };

  const handleCase = (caseMode) => {
    if (mode !== 'visual' || !editorRef.current) return;
    editorRef.current.focus();
    if (transformSelectionText(caseMode)) {
      syncHtml();
    }
  };

  const handleInsertLink = () => {
    const url = window.prompt('Nhập đường dẫn (https://...):');
    if (!url) return;
    exec('createLink', url.trim());
  };

  const handleInsertImageFiles = async (fileList) => {
    if (!fileList?.length) return;
    setUploading(true);
    try {
      const uploaded = await uploadMedia(fileList);
      editorRef.current?.focus();
      for (const item of uploaded) {
        if (!item?.url) continue;
        const caption = item.caption || 'Ảnh bài viết';
        const htmlSnippet = `<figure class="my-4"><img src="${item.url}" alt="${caption}" class="rounded-xl max-w-full h-auto mx-auto" /><figcaption class="text-center text-xs text-slate-500 mt-1">${caption}</figcaption></figure><p><br/></p>`;
        document.execCommand('insertHTML', false, htmlSnippet);
      }
      syncHtml();
    } catch (err) {
      notify.error(err?.message || 'Lỗi tải ảnh lên.', 'editor-upload-error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="border border-slate-300 rounded-2xl overflow-hidden bg-white">
      {/* Toolbar kiểu Word / WP */}
      <div className="bg-slate-50 border-b border-slate-200 p-2 flex flex-wrap items-center gap-1">
        <button type="button" onClick={() => exec('undo')} title="Hoàn tác" className="p-2 rounded-lg hover:bg-slate-200 text-slate-700">
          <Undo2 className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('redo')} title="Làm lại" className="p-2 rounded-lg hover:bg-slate-200 text-slate-700">
          <Redo2 className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-slate-300 mx-1" />

        <select
          defaultValue="P"
          onChange={(e) => exec('formatBlock', e.target.value)}
          className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-700"
          aria-label="Kiểu đoạn"
        >
          <option value="P">Đoạn thường</option>
          <option value="H2">Tiêu đề H2</option>
          <option value="H3">Tiêu đề H3</option>
          <option value="H4">Tiêu đề H4</option>
        </select>

        <select
          defaultValue="3"
          onChange={(e) => exec('fontSize', e.target.value)}
          className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-700"
          aria-label="Cỡ chữ"
        >
          <option value="2">Nhỏ</option>
          <option value="3">Chuẩn</option>
          <option value="4">Vừa</option>
          <option value="5">Lớn</option>
          <option value="6">Rất lớn</option>
        </select>

        <span className="w-px h-5 bg-slate-300 mx-1" />

        <button type="button" onClick={() => exec('bold')} title="In đậm (Ctrl+B)" className="p-2 rounded-lg hover:bg-slate-200 text-slate-800">
          <Bold className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('italic')} title="In nghiêng (Ctrl+I)" className="p-2 rounded-lg hover:bg-slate-200 text-slate-800">
          <Italic className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('underline')} title="Gạch chân (Ctrl+U)" className="p-2 rounded-lg hover:bg-slate-200 text-slate-800">
          <Underline className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('strikeThrough')} title="Gạch ngang" className="p-2 rounded-lg hover:bg-slate-200 text-slate-800">
          <Strikethrough className="w-4 h-4" />
        </button>

        {/* Đổi chữ IN HOA / chữ thường / Hoa đầu từ */}
        <button type="button" onClick={() => handleCase('upper')} title="IN HOA đoạn bôi đen" className="p-2 rounded-lg hover:bg-slate-200 text-slate-800">
          <CaseUpper className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => handleCase('lower')} title="chữ thường đoạn bôi đen" className="p-2 rounded-lg hover:bg-slate-200 text-slate-800">
          <CaseLower className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => handleCase('title')}
          title="Viết Hoa Chữ Cái Đầu"
          className="px-2 py-1.5 rounded-lg hover:bg-slate-200 text-xs font-bold text-slate-800"
        >
          Aa
        </button>

        <span className="w-px h-5 bg-slate-300 mx-1" />

        {/* Căn lề kiểu Word */}
        <button type="button" onClick={() => exec('justifyLeft')} title="Căn trái" className="p-2 rounded-lg hover:bg-slate-200 text-slate-700">
          <AlignLeft className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('justifyCenter')} title="Căn giữa" className="p-2 rounded-lg hover:bg-slate-200 text-slate-700">
          <AlignCenter className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('justifyRight')} title="Căn phải" className="p-2 rounded-lg hover:bg-slate-200 text-slate-700">
          <AlignRight className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('justifyFull')} title="Căn đều 2 bên" className="p-2 rounded-lg hover:bg-slate-200 text-slate-700">
          <AlignJustify className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-slate-300 mx-1" />

        <button type="button" onClick={() => exec('insertUnorderedList')} title="Danh sách chấm" className="p-2 rounded-lg hover:bg-slate-200 text-slate-700">
          <List className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('insertOrderedList')} title="Danh sách số" className="p-2 rounded-lg hover:bg-slate-200 text-slate-700">
          <ListOrdered className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('formatBlock', 'BLOCKQUOTE')} title="Trích dẫn" className="p-2 rounded-lg hover:bg-slate-200 text-slate-700">
          <Quote className="w-4 h-4" />
        </button>
        <button type="button" onClick={handleInsertLink} title="Chèn liên kết" className="p-2 rounded-lg hover:bg-slate-200 text-slate-700">
          <Link2 className="w-4 h-4" />
        </button>

        {/* Chèn ảnh vào giữa bài */}
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          title="Chèn ảnh vào bài viết"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-semibold"
        >
          <ImagePlus className="w-4 h-4" />
          {uploading ? 'Đang tải...' : 'Chèn ảnh'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleInsertImageFiles(e.target.files)}
        />

        <button type="button" onClick={() => exec('removeFormat')} title="Xóa định dạng" className="p-2 rounded-lg hover:bg-slate-200 text-slate-700">
          <Eraser className="w-4 h-4" />
        </button>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMode('visual')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
              mode === 'visual' ? 'bg-blue-800 text-white' : 'bg-white text-slate-700 border border-slate-300'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Soạn thảo
          </button>
          <button
            type="button"
            onClick={() => setMode('html')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
              mode === 'html' ? 'bg-blue-800 text-white' : 'bg-white text-slate-700 border border-slate-300'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            HTML
          </button>
        </div>
      </div>

      {/* Vùng soạn thảo */}
      {mode === 'visual' ? (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={syncHtml}
          data-placeholder={placeholder}
          className="min-h-[340px] max-h-[600px] overflow-y-auto p-5 text-[15px] leading-7 text-slate-800 outline-none [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:my-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:my-2.5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-blue-600 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_a]:text-blue-700 [&_a]:underline empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400"
        />
      ) : (
        <textarea
          rows={15}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="w-full p-4 text-sm font-mono text-slate-800 outline-none"
        />
      )}
    </div>
  );
}