import { createGlobalStyle } from "styled-components";
import reset from "styled-reset";

export const GlobalStyle = createGlobalStyle`
    ${reset}

    :root {
          /* 메인 컬러 */
          --primaryColor: #E6001E;
          --primaryColor-10: rgb(193, 25, 32, 0.1);
          --primaryColor-50: #5b93ff;
          --primaryColorDark: #9c3cfd;
          --secondaryColor : #6B73A8;
          --pointColor : #F54749;
          --hoverColor:#5B93FF12;
          --red-500: #F54749;
          
          /* 무채색 */
          --gray-0:    #FFFFFF;
          --gray-50:   #F5F5F5;
          --gray-100:  #F0F3F9;
          --gray-200:  #EEEEEE;
          --gray-200-80:  #EEEEEE80;
          --gray-300:  #DDDDDD;
          --gray-400:  #CCCCCC;
          --gray-600:  #999999;
          --gray-700:  #666666;
          --gray-800:  #222222;
          --gray-900:  #111111;
          --gray-900-10:  #2222221A;

          
  }

    html {
      font-size: 62.5%;
      height: auto;
      margin: 0;
      padding: 0;
    }
    html, body, #root {
      font-family: 'SUIT';
      font-weight: 400;
      color: var(--gray-900);
      width: 100%;
      height: auto;
      margin: 0;
      padding: 0;
    }
  * {
    font-family: 'SUIT';
    box-sizing: border-box;
    /* &::-webkit-scrollbar {
      width: 7px;
    }
    &::-webkit-scrollbar-thumb {
      background-color: #bbbbbb;
      border-radius: 2.5px;
    }
    &::-webkit-scrollbar-thumb:hover {
      background-color: #aaaaaa;
    } */
  }

  .radix-themes {
    --default-font-family: 'SUIT';
  }

  /* body {
    -webkit-user-select:none;
    -moz-user-select:none;
    -ms-user-select:none;
    user-select:none
  } */

  button {
    margin: 0;
    padding: 0;
    border: none;
    outline: none !important;
    cursor: pointer !important;
    line-height: 1;
    font-size: 1rem;
    color: var(--gray-900);
    background-color: transparent;
    }

.sellkit_toast > div {
  margin : 0;
}

// todo 라디오 체크 시 색상 변경 (추후 라디오 컴포넌트 수정 시 삭제)
.rt-BaseRadioRoot:where(.rt-variant-surface):where(:checked, [data-state='checked'])::before{
    background-color: var(--primaryColor);
  }

  // todo 모달쉘 스크롤 영역 너비 100% 처리
  .rt-ScrollAreaViewport > div {
    width: 100% !important;
  }
`;
