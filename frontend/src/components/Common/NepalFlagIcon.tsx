import React from 'react';

interface NepalFlagIconProps {
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}

export const NepalFlagIcon: React.FC<NepalFlagIconProps> = ({
  width = 14,
  height = 17,
  style,
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="-17.582 -4.664 71.571 87.246"
    width={width}
    height={height}
    aria-hidden="true"
    style={{ display: 'block', flexShrink: 0, ...style }}
  >
    <path
      d="M-15 37.574h60L-15 0v80h60l-60-60z"
      fill="#DC143C"
      stroke="#003893"
      strokeWidth="5.165"
      strokeLinejoin="miter"
    />
    <g fill="#FFFFFF">
      <path d="M-11.95 23.483a12.84 12.84 0 0023.9 0 11.95 11.95 0 01-23.9 0" />
      <g transform="translate(0 29.045) scale(5.56106)">
        <circle r="1" />
        <g id="np-d">
          <g id="np-c">
            <path id="np-b" d="M.195-.98L0-1.39l-.195.408" transform="rotate(11.25)" />
            <use href="#np-b" transform="rotate(22.5)" />
            <use href="#np-b" transform="rotate(45)" />
          </g>
          <use href="#np-c" transform="rotate(67.5)" />
        </g>
        <use href="#np-d" transform="scale(-1 1)" />
      </g>
      <g transform="matrix(8.1434 0 0 8.1434 0 58.787)">
        <circle r="1" />
        <g id="np-g">
          <g id="np-f">
            <path id="np-e" d="M.259.966L0 1.576l-.259-.61" />
            <use href="#np-e" transform="rotate(180)" />
          </g>
          <use href="#np-f" transform="rotate(90)" />
        </g>
        <use href="#np-g" transform="rotate(30)" />
        <use href="#np-g" transform="rotate(60)" />
      </g>
    </g>
  </svg>
);
