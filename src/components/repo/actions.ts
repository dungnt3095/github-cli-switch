export type FolderActions = {
  onOpen: (dir: string) => void;
  onVscode: (dir: string) => void;
  onShell: (dir: string) => void;
  onRemove: (dir: string) => void;
  onClone: () => void;
  onChoose: () => void;
};
