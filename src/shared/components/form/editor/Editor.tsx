import { Color } from "@tiptap/extension-color";
import { ListItem } from "@tiptap/extension-list-item";
import { TextStyle } from "@tiptap/extension-text-style";
import { StarterKit } from "@tiptap/starter-kit";
import { EditorContent, useEditor } from "@tiptap/react";
import styled from "styled-components";
import ImageResize from "tiptap-extension-resize-image";
import { HardBreak } from "@tiptap/extension-hard-break";
import { Paragraph } from "@tiptap/extension-paragraph";
import Youtube from "@tiptap/extension-youtube";
import { Extension } from "@tiptap/core";
import EditorMenu from "@/shared/components/form/editor/EditorMenu";

// 이미지 선택 시 ↓ 키로 다음 줄로 이동하는 확장
const ImageNavigation = Extension.create({
  name: "imageNavigation",

  addKeyboardShortcuts() {
    return {
      ArrowDown: ({ editor }) => {
        const { state } = editor;
        const { selection } = state;

        // 현재 선택된 노드 확인
        const node = state.doc.nodeAt(selection.from);

        // 이미지 노드인 경우 다음 위치로 커서 이동
        if (node && node.type.name === "imageResize") {
          const pos = selection.from + node.nodeSize;
          editor.commands.setTextSelection(pos);
          return true;
        }
        return false;
      },
    };
  },
});

const extensions = [
  Color.configure({ types: [TextStyle.name, ListItem.name] }),
  ImageResize.configure({ inline: true }),
  Youtube.configure({
    inline: false,
    width: 640,
    height: 480,
    controls: true,
    nocookie: true,
  }),
  ImageNavigation,
  TextStyle,
  HardBreak,
  Paragraph,
  StarterKit.configure({
    paragraph: false,
    bulletList: {
      keepMarks: true,
      keepAttributes: true, // TODO : Making this as `false` becase marks are not preserved when I try to preserve attrs, awaiting a bit of help
    },
    orderedList: {
      keepMarks: true,
      keepAttributes: true, // TODO : Making this as `false` becase marks are not preserved when I try to preserve attrs, awaiting a bit of help
    },
  }),
];

interface IEditorProps {
  onChange: any;
  content: any;
  isEdit?: boolean;
}

const Editor = ({ onChange, content, isEdit = true }: IEditorProps) => {
  const editor = useEditor({
    extensions: [...extensions],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    onCreate: ({ editor }) => {
      if (content) editor.commands.setContent(content);
    },
    editable: isEdit,
    immediatelyRender: false, // ssr
  });

  // & 초기값을 못잡아서 effect로 감지 로직 추가
  // useEffect(() => {
  //   if (editor && content) {
  //     // 에디터가 초기화된 후 RawHTML로 변환
  //     const parser = new DOMParser();
  //     const doc = parser.parseFromString(content, "text/html");
  //     const codeWrapElement = doc.querySelector("#codeWrap");
  //     if (codeWrapElement) {
  //       // 부모 요소에서 자식 요소들을 분리
  //       const children = Array.from(codeWrapElement.childNodes);

  //       // 부모 요소 제거
  //       codeWrapElement.remove();

  //       // 분리된 자식 요소들을 부모 없이 DOM에 추가
  //       children.reverse().forEach(child => {
  //         // 첫 번째 자식 앞에 요소 추가
  //         doc.body.insertBefore(child, doc.body.firstChild);
  //       });
  //     }
  //     editor.commands.setContent({
  //       type: "rawHTML",
  //       attrs: {
  //         content: doc.body.innerHTML,
  //       },
  //     });
  //   }
  // }, [editor, content]);

  if (!editor) return <div>loading...</div>; // 인디케이터로 대체
  return (
    <>
      {isEdit && <EditorMenu editor={editor} />}
      <CustomEditor editor={editor} />
    </>
  );
};

const CustomEditor = styled(EditorContent)`
  & > .tiptap {
    :first-child {
      margin-top: 0;
    }
    p {
      margin: 0;
    }
    padding: 20px;
    height: 500px;
    border: 1px solid #c3c3c3;
    overflow-y: auto;
    outline: none;

    &::-webkit-scrollbar {
      width: 7px;
    }
    &::-webkit-scrollbar-thumb {
      background-color: #bbbbbb;
      border-radius: 2.5px;
    }
    &::-webkit-scrollbar-thumb:hover {
      background-color: #aaaaaa;
    }
  }

  ul,
  ol {
    list-style: auto;
    padding: 0 1rem;
    margin: 1.25rem 1rem 1.25rem 0.4rem;

    li p {
      margin-top: 0.25em;
      margin-bottom: 0.25em;
    }
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    line-height: 1.1;
    margin-top: 2.5rem;
    text-wrap: pretty;
  }

  h1,
  h2 {
    margin-top: 3.5rem;
    margin-bottom: 1.5rem;
  }

  h1 {
    font-size: 2.2rem;
  }

  h2 {
    font-size: 2rem;
  }

  h3 {
    font-size: 1.8rem;
  }

  h4 {
    font-size: 1.6rem;
  }
  h5 {
    font-size: 1.4rem;
  }
  h6 {
    font-size: 1.2rem;
  }

  strong {
    font-weight: 800;
  }

  em {
    font-style: italic;
  }

  code {
    background-color: rgba(88, 5, 255, 0.05);
    border-radius: 0.4rem;
    color: #2e2b29;
    font-size: 1.6rem;
    padding: 0.25em 0.3em;
  }

  pre {
    background: #111;
    border-radius: 0.5rem;
    color: #fff;
    margin: 1.5rem 0;
    padding: 0.75rem 1rem;

    code {
      background: none;
      color: inherit;
      font-size: 1.6rem;
      padding: 0;
    }
  }

  blockquote {
    border-left: 3px solid #9e9e9e;
    margin: 1.5rem 0;
    padding-left: 1rem;
  }

  hr {
    border: none;
    border-top: 1px solid var(--gray-2);
    margin: 2rem 0;
  }

  /* Youtube 반응형 처리 */
  div[data-youtube-video] {
    position: relative;
    max-width: 100%;
    height: auto;

    iframe {
      max-width: 100%;
      height: auto;
      aspect-ratio: 16 / 9;
    }
  }

  @media (max-width: 768px) {
    div[data-youtube-video] iframe {
      width: 100% !important;
      height: auto !important;
    }
  }

  /* Drag Handle 스타일 */
  .drag-handle {
    cursor: grab;
    position: absolute;
    left: -30px;
    top: 50%;
    transform: translateY(-50%);
    opacity: 0;
    transition: opacity 0.2s;
    padding: 4px;
    color: #666;
    font-size: 16px;
    line-height: 1;
    user-select: none;
  }

  .drag-handle:active {
    cursor: grabbing;
  }

  .ProseMirror > * {
    position: relative;
  }

  .ProseMirror > *:hover .drag-handle,
  .ProseMirror-focused .drag-handle:hover {
    opacity: 1;
  }

  @media (max-width: 768px) {
    .drag-handle {
      left: -25px;
      font-size: 14px;
    }
  }
`;

export default Editor;
