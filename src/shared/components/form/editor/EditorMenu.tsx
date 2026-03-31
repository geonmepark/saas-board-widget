import styled from "styled-components";

// icon
import {
  Bold,
  Italic,
  ListOrdered,
  Strikethrough,
  Image as ImageIcon,
  Undo2,
  Redo2,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Youtube as YoutubeIcon,
} from "lucide-react";

import { Editor } from "@tiptap/react";
import { adminFileUploadService } from "@/shared/api/fileUpload";
import toast from "react-hot-toast";

interface IEditorMenuProps {
  editor: Editor | null;
}

const EditorMenu = ({ editor }: IEditorMenuProps) => {
  if (!editor) {
    return null;
  }

  const addImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
      if (file) {
        // admin 타입으로 단일 이미지 업로드
        const response = await adminFileUploadService.upload(file, "image");

        if (response.data?.[0]?.fileUrl) {
          editor
            .chain()
            .focus()
            .setImage({ src: response.data[0].fileUrl })
            .insertContent({ type: "paragraph" }) // 이미지 다음에 새 단락 추가
            .run();
          toast("이미지가 업로드되었습니다.");
        }
      }
    } catch (error) {
      console.error("이미지 업로드 실패:", error);
      toast("이미지 업로드에 실패했습니다.");
    }
  };

  const addYoutube = () => {
    const url = prompt("유튜브 URL을 입력하세요:");
    if (url) {
      editor.commands.setYoutubeVideo({ src: url });
      toast("유튜브 영상이 추가되었습니다.");
    }
  };

  return (
    <Container>
      <HeadingsWrap>
        <MenuButton
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
          className={
            editor.isActive("heading", { level: 1 }) ? "is-active" : ""
          }
        >
          <Heading1 size={20} />
        </MenuButton>
        <MenuButton
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={
            editor.isActive("heading", { level: 2 }) ? "is-active" : ""
          }
        >
          <Heading2 size={20} />
        </MenuButton>
        <MenuButton
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          className={
            editor.isActive("heading", { level: 3 }) ? "is-active" : ""
          }
        >
          <Heading3 size={20} />
        </MenuButton>
        <MenuButton
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 4 }).run()
          }
          className={
            editor.isActive("heading", { level: 4 }) ? "is-active" : ""
          }
        >
          <Heading4 size={20} />
        </MenuButton>
        <MenuButton
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 5 }).run()
          }
          className={
            editor.isActive("heading", { level: 5 }) ? "is-active" : ""
          }
        >
          <Heading5 size={20} />
        </MenuButton>
        <MenuButton
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 6 }).run()
          }
          className={
            editor.isActive("heading", { level: 6 }) ? "is-active" : ""
          }
        >
          <Heading6 size={20} />
        </MenuButton>
      </HeadingsWrap>
      <ButtonGroup>
        {/* <MenuButton
        type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive("bulletList") ? "is-active" : ""}
        >
          <List size={20} />
        </MenuButton> */}
        <MenuButton
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive("orderedList") ? "is-active" : ""}
        >
          <ListOrdered size={20} />
        </MenuButton>
        <MenuButton
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          className={editor.isActive("bold") ? "is-active" : ""}
        >
          <Bold size={20} />
        </MenuButton>
        <MenuButton
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          className={editor.isActive("italic") ? "is-active" : ""}
        >
          <Italic size={20} />
        </MenuButton>
        <MenuButton
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          disabled={!editor.can().chain().focus().toggleStrike().run()}
          className={editor.isActive("strike") ? "is-active" : ""}
        >
          <Strikethrough size={20} />
        </MenuButton>
      </ButtonGroup>
      <ButtonGroup>
        {/* keep */}
        {/* <MenuButton
        type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={editor.isActive("blockquote") ? "is-active" : ""}
        >
          Blockquote
        </MenuButton> */}
        {/* <MenuButton
        type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          Horizontal rule
        </MenuButton> */}
        {/* <MenuButton
        type="button" onClick={() => editor.chain().focus().setHardBreak().run()}>
          Hard break
        </MenuButton> */}
      </ButtonGroup>
      <ButtonGroup>
        <MenuButton
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
        >
          <Undo2 size={20} />
        </MenuButton>
        <MenuButton
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
        >
          <Redo2 size={20} />
        </MenuButton>
      </ButtonGroup>
      <ButtonGroup>
        <ImageButton>
          <ImageIcon size={20} />
          <HiddenInput type={"file"} accept={"image"} onChange={addImage} />
        </ImageButton>
        <MenuButton type="button" onClick={addYoutube}>
          <YoutubeIcon size={20} />
        </MenuButton>
      </ButtonGroup>
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  gap: 20px;
  padding: 0 10px;
  border-top: 1px solid #c3c3c3;
  border-left: 1px solid #c3c3c3;
  border-right: 1px solid #c3c3c3;
  overflow: auto;
`;
const HeadingsWrap = styled.div`
  display: flex;
  align-items: center;
`;
const ButtonGroup = styled.div`
  display: flex;
  align-items: center;
`;
const MenuButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: #666;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: #f0f0f0;
    color: #000;
  }

  &.is-active {
    color: #000;
    background: #e0e0e0;
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  height: 38px;
`;

const ImageButton = styled.button`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: #666;
  transition: all 0.2s;
  height: 38px;

  &:hover {
    background: #f0f0f0;
    color: #000;
  }
`;

const HiddenInput = styled.input`
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
`;

export default EditorMenu;
