window.__ModuleLoader__.load({
  id: '@local/dsh-text-library',
  factory(require) {
    const React = require('react')
    const {
      useCallback, useEffect, useMemo, useRef, useState,
    } = React
    const h = React.createElement

    const NS = 'textLibrary'
    const PANEL_ID = 'text-library'
    const API = 'text-library/'

    const zh = {
      'panel.label': '剪贴板',
      'app.title': '剪贴板',
      'app.subtitle': '今天复制的文字和截图，随时找回来。',
      'app.local': '只保存在本机',
      'action.close': '返回对话',
      'action.retry': '重试',
      'action.copy': '复制全文',
      'action.copyPath': '复制路径',
      'action.copied': '已复制全文',
      'action.copyFailed': '复制失败，请手动选择文本',
      'action.favorite': '收藏',
      'action.unfavorite': '取消收藏',
      'action.edit': '编辑',
      'action.delete': '删除',
      'action.expand': '展开全文',
      'action.collapse': '收起',
      'action.clear': '清空今日',
      'action.undo': '撤销',
      'action.save': '保存',
      'action.settings': '设置',
      'action.cancel': '取消',
      'capture.auto': '自动捕获文字/截图',
      'capture.manual': '手动粘贴',
      'capture.active': '正在监听系统剪贴板',
      'capture.starting': '正在启动剪贴板监听…',
      'capture.manualState': '手动录入模式',
      'capture.fallback': '仅捕获本页内的复制',
      'capture.error.item-too-large': '有一条超长文本未保存',
      'capture.error.image-too-large': '有一张截图超过 50 MB，未保存',
      'capture.error.image-save-failed': '有一张截图未能保存',
      'capture.error.capture-error': '有一条文本未保存',
      'capture.error.watcher-start-failed': '剪贴板监听启动失败，正在重试',
      'capture.error.watcher-stopped': '剪贴板监听已停止，正在重试',
      'capture.fallbackHint': '当前平台无法在后台读取系统剪贴板，自动模式只捕获本页内的复制；其他应用请改用手动粘贴。',
      'capture.permissionHint': '当前无法读取剪贴板，请改用手动粘贴，或检查系统的剪贴板权限。',
      'capture.switchedAuto': '已开启自动捕获',
      'capture.switchedManual': '已切换为手动粘贴',
      'rule.title': '每天 {time} 自动清空未收藏内容',
      'rule.body': '不同于windows系统自带的clipboard只能保留固定长度的剪贴板内容，而且还不能编辑。该插件不管你复制了10 条还是 100 条都会保留，只有你删除、收藏或清空会离开列表。清空只清理当日未收藏的记录。\n你可以在设置里设置每日清空的时间',
      'settings.title': '规则与设置',
      'mode.title': '录入方式',
      'settings.resetLabel': '每日清空时间',
      'settings.resetHint': '按本机时区。为避免缩短当前保留周期，修改后先到原定清空点，之后按新时间；不会立刻删除现有记录。',
      'settings.save': '保存时间',
      'settings.saved': '清空时间已保存',
      'settings.saveFailed': '保存失败，请重试',
      'settings.next': '下次清空：{time}',
      'settings.remaining': '还有 {duration}',
      'settings.due': '即将清空',
      'settings.quick': '常用',
      'settings.floating': '悬浮球',
      'settings.floatingOn': '已显示',
      'settings.floatingOff': '已隐藏',
      'settings.imageDirectory': '截图保存目录',
      'settings.imageDirHint': '可填写任意绝对路径；截图以 PNG 保存在这里，只在自动捕获模式下录入。只影响之后的新截图，已有截图保留在原路径。清空今日或自动清空删除未收藏截图时，会同时删除对应文件；收藏的截图不会被自动清空删除，但手动删除收藏仍会删除文件。留空恢复默认目录。',
      'settings.imageDirSave': '保存目录',
      'settings.imageDirSaved': '截图目录已保存',
      'settings.imageDirFailed': '目录无效或无法创建，请检查路径',
      'settings.imageDirPlaceholder': '例如 D:\\Screenshots',
      'settings.privacy': '状态保存在本机 JSON 文件中；单条文字超过 10 MB、单张截图超过 50 MB 会提示未保存，不会截断。',
      'tab.today': '今日',
      'tab.favorites': '收藏',
      'search.placeholder': '搜索当前列表…',
      'search.clear': '清除搜索',
      'empty.loading': '正在读取本地剪贴板…',
      'empty.loadError': '无法读取本地剪贴板',
      'empty.loadErrorHint': '请确认 DSH 已完成加载，然后重试。',
      'empty.today.title': '今天还没有复制内容',
      'empty.today.auto': '在任意应用里复制文字或截图，内容会自动出现在这里。',
      'empty.today.manual': '在上方输入或粘贴文字后保存；截图需要自动捕获模式。',
      'empty.today.fallback': '当前平台只捕获本页内的复制；其他应用请切换到手动粘贴。',
      'empty.favorites.title': '收藏夹还是空的',
      'empty.favorites.body': '在任意记录上点星标，它就会留在这里，不受每日清空影响。',
      'empty.search.title': '没有匹配的记录',
      'empty.search.query': '没有找到包含“{query}”的记录',
      'manual.title': '手动输入',
      'manual.placeholder': '粘贴或输入要保存的文字…',
      'manual.save': '保存到剪贴板',
      'manual.saved': '已保存到剪贴板',
      'manual.empty': '请先粘贴或输入文字',
      'manual.tooLarge': '这段文字超过 10 MB，未保存',
      'manual.favoriteExists': '这段文字已在收藏夹中',
      'manual.counter': '{count} 字',
      'edit.title': '编辑草稿',
      'edit.hint': 'Ctrl/Cmd+Enter 保存，Esc 取消',
      'edit.save': '保存修改',
      'edit.saved': '修改已保存',
      'edit.empty': '内容不能为空',
      'edit.duplicate': '已有相同的文本，请先处理另一条',
      'edit.locked': '先保存或取消当前编辑',
      'meta.edited': '已编辑',
      'orb.open': '打开剪贴板',
      'orb.hide': '隐藏悬浮球',
      'toast.floatingShown': '悬浮球已显示',
      'toast.floatingHidden': '悬浮球已隐藏',
      'toast.floatingError': '悬浮球设置保存失败',
      'toast.pathCopied': '图片路径已复制',
      'source.auto': '自动捕获',
      'source.manual': '手动录入',
      'source.image': '图片',
      'meta.chars': '{count} 字',
      'meta.image': '{width}×{height} · {size}',
      'meta.favoriteAt': '收藏于 {time}',
      'image.loading': '正在载入图片…',
      'image.loadError': '图片读取失败',
      'image.preview': '查看图片',
      'image.close': '关闭预览',
      'toast.deleted': '已删除这条记录',
      'toast.undone': '已撤销，恢复 {count} 条',
      'toast.undoExpired': '撤销已过期',
      'toast.undoEmpty': '没有可恢复的记录',
      'toast.settled': '已自动清空 {count} 条未收藏的过期记录',
      'toast.favorited': '已加入收藏',
      'toast.unfavorited': '已取消收藏',
      'toast.cleared': '已清空 {count} 条今日记录，收藏保留',
      'toast.clearEmpty': '今日没有可清空的记录',
      'toast.error': '操作未完成，请重试',
      'sync.error': '与本地剪贴板的连接中断，正在重试…',
      'duration.soon': '不到 1 分钟',
      'duration.minutes': '{minutes} 分钟',
      'duration.hours': '{hours} 小时',
      'duration.hoursMinutes': '{hours} 小时 {minutes} 分钟',
      'footer.local': '本地保存 · 收藏不受清空影响 · 文字上限 10 MB / 截图上限 50 MB',
    }

    const en = {
      'panel.label': 'Clipboard',
      'app.title': 'Clipboard',
      'app.subtitle': 'Everything you copied today — text and screenshots.',
      'app.local': 'Stored on this computer',
      'action.close': 'Back to conversation',
      'action.retry': 'Retry',
      'action.copy': 'Copy full text',
      'action.copyPath': 'Copy path',
      'action.copied': 'Full text copied',
      'action.copyFailed': 'Copy failed. Select the text manually.',
      'action.favorite': 'Add to favorites',
      'action.unfavorite': 'Remove from favorites',
      'action.edit': 'Edit',
      'action.delete': 'Delete',
      'action.expand': 'Show full text',
      'action.collapse': 'Collapse',
      'action.clear': 'Clear today',
      'action.undo': 'Undo',
      'action.save': 'Save',
      'action.settings': 'Settings',
      'action.cancel': 'Cancel',
      'capture.auto': 'Auto-capture text/screenshots',
      'capture.manual': 'Paste manually',
      'capture.active': 'Listening to the system clipboard',
      'capture.starting': 'Starting the clipboard listener…',
      'capture.manualState': 'Manual paste mode',
      'capture.fallback': 'Capturing copies made on this page only',
      'capture.error.item-too-large': 'One oversized text item was not saved',
      'capture.error.image-too-large': 'One screenshot over 50 MB was not saved',
      'capture.error.image-save-failed': 'One screenshot could not be saved',
      'capture.error.capture-error': 'One item could not be saved',
      'capture.error.watcher-start-failed': 'The clipboard listener could not start; retrying',
      'capture.error.watcher-stopped': 'The clipboard listener stopped; retrying',
      'capture.fallbackHint': 'This platform cannot read the system clipboard in the background. Auto mode only captures copies made on this page; use manual paste for other apps.',
      'capture.permissionHint': 'The clipboard cannot be read right now. Use manual paste, or check the system clipboard permission.',
      'capture.switchedAuto': 'Auto-capture is on',
      'capture.switchedManual': 'Switched to manual paste',
      'rule.title': 'Daily clearing at {time}; un-favorited items only',
      'rule.body': 'Unlike the clipboard built into Windows, which keeps a fixed amount of clipboard content and cannot edit it, this plugin preserves everything you copy — whether it is 10 items or 100. Items leave the list only when you delete, favorite, or clear them. Clearing removes only today\'s un-favorited records.\nYou can set the daily clearing time in Settings.',
      'settings.title': 'Rules & settings',
      'mode.title': 'Input method',
      'settings.resetLabel': 'Daily clearing time',
      'settings.resetHint': 'Uses this computer’s time zone. To avoid shortening the current period, the original next clearing still happens first, then the new time governs. Existing items are never deleted immediately.',
      'settings.save': 'Save time',
      'settings.saved': 'Clearing time saved',
      'settings.saveFailed': 'Could not save. Try again.',
      'settings.next': 'Next clearing: {time}',
      'settings.remaining': 'in {duration}',
      'settings.due': 'Clearing soon',
      'settings.quick': 'Common',
      'settings.floating': 'Floating button',
      'settings.floatingOn': 'Shown',
      'settings.floatingOff': 'Hidden',
      'settings.imageDirectory': 'Screenshot folder',
      'settings.imageDirHint': 'Enter any absolute folder. Screenshots are saved here as PNG and captured only in auto-capture mode. This affects new screenshots only; existing files stay where they are. Clearing or daily auto-clearing an un-favorited screenshot deletes its file. Auto-clearing never deletes favorited screenshots, but deleting one manually still removes its file. Leave blank for the default folder.',
      'settings.imageDirSave': 'Save folder',
      'settings.imageDirSaved': 'Screenshot folder saved',
      'settings.imageDirFailed': 'The folder is invalid or cannot be created',
      'settings.imageDirPlaceholder': 'e.g. D:\\Screenshots',
      'settings.privacy': 'State lives in a local JSON file. Text over 10 MB and screenshots over 50 MB are refused rather than truncated.',
      'tab.today': 'Today',
      'tab.favorites': 'Favorites',
      'search.placeholder': 'Search this list…',
      'search.clear': 'Clear search',
      'empty.loading': 'Reading the local clipboard…',
      'empty.loadError': 'Could not read the local clipboard',
      'empty.loadErrorHint': 'Confirm DSH has finished loading, then retry.',
      'empty.today.title': 'Nothing copied today yet',
      'empty.today.auto': 'Copy text or a screenshot in any app and it appears here.',
      'empty.today.manual': 'Type or paste text above and save it. Screenshots need auto-capture.',
      'empty.today.fallback': 'This platform only captures copies made on this page; switch to manual paste for other apps.',
      'empty.favorites.title': 'No favorites yet',
      'empty.favorites.body': 'Star any item to keep it here, outside daily clearing.',
      'empty.search.title': 'No matching items',
      'empty.search.query': 'No item contains “{query}”',
      'manual.title': 'Manual input',
      'manual.placeholder': 'Paste or type the text to keep…',
      'manual.save': 'Save to clipboard',
      'manual.saved': 'Saved to the clipboard',
      'manual.empty': 'Paste or type some text first',
      'manual.tooLarge': 'This text is over 10 MB and was not saved',
      'manual.favoriteExists': 'This text is already in Favorites',
      'manual.counter': '{count} characters',
      'edit.title': 'Edit draft',
      'edit.hint': 'Ctrl/Cmd+Enter to save, Esc to cancel',
      'edit.save': 'Save changes',
      'edit.saved': 'Changes saved',
      'edit.empty': 'Text cannot be empty',
      'edit.duplicate': 'Another item already has this text',
      'edit.locked': 'Save or cancel the current edit first',
      'meta.edited': 'Edited',
      'orb.open': 'Open clipboard',
      'orb.hide': 'Hide floating button',
      'toast.floatingShown': 'Floating button shown',
      'toast.floatingHidden': 'Floating button hidden',
      'toast.floatingError': 'Could not save the floating button setting',
      'toast.pathCopied': 'Image path copied',
      'source.auto': 'Auto-captured',
      'source.manual': 'Manual',
      'source.image': 'Image',
      'meta.chars': '{count} characters',
      'meta.image': '{width}×{height} · {size}',
      'meta.favoriteAt': 'Favorited {time}',
      'image.loading': 'Loading image…',
      'image.loadError': 'Could not load image',
      'image.preview': 'View image',
      'image.close': 'Close preview',
      'toast.deleted': 'Item deleted',
      'toast.undone': 'Undone; {count} restored',
      'toast.undoExpired': 'That undo is no longer available',
      'toast.undoEmpty': 'Nothing to restore',
      'toast.settled': 'Automatically cleared {count} expired un-favorited items',
      'toast.favorited': 'Added to favorites',
      'toast.unfavorited': 'Removed from favorites',
      'toast.cleared': 'Cleared {count} today items; favorites kept',
      'toast.clearEmpty': 'Nothing to clear today',
      'toast.error': 'The action did not finish. Try again.',
      'sync.error': 'Lost the connection to the local clipboard; retrying…',
      'duration.soon': 'under a minute',
      'duration.minutes': '{minutes} min',
      'duration.hours': '{hours} hr',
      'duration.hoursMinutes': '{hours} hr {minutes} min',
      'footer.local': 'Stored locally · Favorites survive clearing · 10 MB text / 50 MB screenshot',
    }

    const CSS = `
.tl-page {
  --tl-accent: var(--dsw-static-amber-500);
  --tl-accent-soft: color-mix(in srgb, var(--dsw-static-amber-500) 12%, transparent);
  --tl-accent-line: color-mix(in srgb, var(--dsw-static-amber-500) 42%, transparent);
  box-sizing: border-box;
  height: 100%;
  overflow-y: auto;
  padding: 30px clamp(20px, 4vw, 48px) 56px;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
}
html[data-platform='darwin'] .tl-page {
  padding-top: calc(30px + var(--dsh-frame-top-clearance, 0px));
}
.tl-shell { width: 100%; max-width: 980px; margin: 0 auto; }
.tl-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
}
.tl-heading { min-width: 0; }
.tl-eyebrow {
  margin-bottom: 6px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  font-weight: 500;
}
.tl-title {
  margin: 0 0 5px;
  font-size: 22px;
  line-height: 1.3;
  font-weight: 500;
  letter-spacing: -.015em;
}
.tl-subtitle {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 1.5;
}
.tl-head-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: wrap;
  padding-top: 4px;
}
.tl-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 30px;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 999px;
  background: var(--dsw-alias-card-fill);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  white-space: nowrap;
}
.tl-dot {
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
  background: var(--dsw-alias-label-caption);
}
.tl-status[data-tone='live'] .tl-dot { background: var(--dsw-alias-state-success-primary); }
.tl-status[data-tone='warn'] .tl-dot { background: var(--dsw-static-amber-500); }
.tl-status[data-tone='busy'] .tl-dot { background: var(--dsw-alias-label-tertiary); }
.tl-ghost, .tl-primary, .tl-danger, .tl-quiet {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 11px;
  border-radius: 8px;
  border: 1px solid transparent;
  font: inherit;
  font-size: 12.5px;
  line-height: 1;
  cursor: pointer;
  transition: background-color .14s ease, border-color .14s ease, color .14s ease;
}
.tl-ghost {
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  border-color: var(--dsw-alias-border-l2);
}
.tl-ghost:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.tl-primary {
  color: var(--dsw-alias-label-on-color);
  background: var(--dsw-alias-button-primary-fill);
  border-color: var(--dsw-alias-button-primary-fill);
}
.tl-primary:hover { background: var(--dsw-alias-button-primary-hover); border-color: var(--dsw-alias-button-primary-hover); }
.tl-danger {
  color: var(--dsw-alias-state-error-primary);
  background: transparent;
  border-color: var(--dsw-alias-border-l2);
}
.tl-danger:hover { background: var(--dsw-alias-interactive-bg-hover-danger); border-color: var(--dsw-alias-state-error-primary); }
.tl-quiet {
  color: var(--dsw-alias-label-tertiary);
  background: transparent;
  border-color: transparent;
}
.tl-quiet:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }
.tl-page button:disabled { opacity: .48; cursor: default; }
.tl-page button:focus-visible, .tl-page input:focus-visible, .tl-page textarea:focus-visible {
  outline: 2px solid var(--dsw-alias-link);
  outline-offset: 2px;
}
.tl-rule {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  margin-top: 22px;
  padding: 16px 18px;
  border: 1px solid var(--tl-accent-line);
  border-radius: 14px;
  background: var(--dsw-static-amber-100);
}
.tl-rule-icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  margin-top: 1px;
  border-radius: 9px;
  color: var(--dsw-static-amber-600);
  background: var(--tl-accent-soft);
}
.tl-rule-copy { min-width: 0; }
.tl-rule-title { margin: 0; font-size: 13.5px; font-weight: 600; line-height: 1.45; color: var(--dsw-static-neutral-bluish-1000); }
.tl-rule-body { margin: 5px 0 0; color: var(--dsw-static-neutral-bluish-800); font-size: 12.5px; line-height: 1.65; white-space: pre-line; }
.tl-rule-next { margin: 5px 0 0; color: var(--dsw-static-neutral-bluish-700); font-size: 11.5px; line-height: 1.5; }
.tl-rule .tl-ghost { color: var(--dsw-static-neutral-bluish-800); }
.tl-rule .tl-ghost:hover {
  color: var(--dsw-static-neutral-bluish-1000);
  background: color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 8%, transparent);
}
.tl-rule-action { margin-left: auto; flex: none; padding-top: 1px; }
.tl-settings {
  margin-top: 10px;
  padding: 17px 18px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 14px;
  background: var(--dsw-alias-card-fill);
}
.tl-settings-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 22px;
  flex-wrap: wrap;
}
.tl-settings-title { margin: 0; font-size: 13px; font-weight: 600; }
.tl-settings-hint { margin: 5px 0 0; max-width: 560px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.6; }
.tl-time-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tl-time-input {
  box-sizing: border-box;
  min-height: 34px;
  padding: 0 9px;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 8px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.tl-presets {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  margin-top: 12px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}
.tl-preset {
  min-height: 26px;
  padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.tl-preset:hover { border-color: var(--dsw-alias-border-l3); color: var(--dsw-alias-label-primary); }
.tl-fineprint {
  margin: 12px 0 0;
  padding-top: 12px;
  border-top: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
  line-height: 1.6;
}
.tl-switch {
  position: relative;
  flex: none;
  width: 38px;
  height: 22px;
  padding: 0;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 999px;
  background: var(--dsw-alias-bg-module-platform);
  cursor: pointer;
  transition: background-color .14s ease, border-color .14s ease;
}
.tl-switch[aria-checked='true'] {
  border-color: var(--dsw-alias-button-primary-fill);
  background: var(--dsw-alias-button-primary-fill);
}
.tl-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 50%;
  background: var(--dsw-alias-bg-base);
  transition: transform .14s ease;
}
.tl-switch[aria-checked='true'] .tl-switch-knob { transform: translateX(16px); }
.tl-switch-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
  white-space: nowrap;
}
.tl-modebar {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  margin-top: 18px;
}
.tl-floating-setting {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding: 13px 16px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background: var(--dsw-alias-card-fill);
}
.tl-mode-title { font-size: 13px; font-weight: 600; }
.tl-segment {
  display: inline-flex;
  flex: none;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  background: var(--dsw-alias-bg-module-platform);
}
.tl-segment button {
  min-height: 29px;
  padding: 0 11px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
  white-space: nowrap;
}
.tl-segment button[aria-pressed='true'] {
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
}
.tl-composer {
  margin-top: 14px;
  padding: 15px 16px 13px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 14px;
  background: var(--dsw-alias-card-fill);
}
.tl-textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 92px;
  max-height: 320px;
  resize: vertical;
  padding: 11px 12px;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13.5px;
  line-height: 1.65;
}
.tl-textarea::placeholder { color: var(--dsw-alias-markdown-placeholder); }
.tl-composer-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 9px;
}
.tl-counter { color: var(--dsw-alias-label-tertiary); font-size: 11.5px; font-variant-numeric: tabular-nums; }
.tl-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 26px;
}
.tl-tabs {
  display: inline-flex;
  gap: 3px;
  padding: 3px;
  border-radius: 10px;
  background: var(--dsw-alias-bg-module-platform);
}
.tl-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 30px;
  padding: 0 11px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.tl-tab[aria-pressed='true'] {
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
}
.tl-tab-count { color: var(--dsw-alias-label-tertiary); font-size: 11px; font-variant-numeric: tabular-nums; }
.tl-search {
  position: relative;
  flex: 1 1 210px;
  min-width: 170px;
  max-width: 300px;
  margin-left: auto;
}
.tl-search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--dsw-alias-label-caption);
  pointer-events: none;
}
.tl-search input {
  box-sizing: border-box;
  width: 100%;
  min-height: 34px;
  padding: 0 30px 0 32px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 9px;
  background: var(--dsw-alias-card-fill);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
}
.tl-search input::placeholder { color: var(--dsw-alias-markdown-placeholder); }
.tl-search input::-webkit-search-cancel-button { display: none; }
.tl-search-clear {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
.tl-search-clear:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.tl-toolbar-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.tl-list { display: grid; gap: 9px; margin-top: 14px; }
.tl-card {
  padding: 13px 15px 11px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 13px;
  background: var(--dsw-alias-card-fill);
  transition: border-color .14s ease, background-color .14s ease;
}
@media (hover: hover) {
  .tl-card:hover { border-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-card-fill-hover); }
}
.tl-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.tl-meta {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  min-width: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
  line-height: 1.4;
}
.tl-source {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
}
.tl-source::before {
  content: '';
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--dsw-alias-label-caption);
}
.tl-source[data-source='manual']::before { background: var(--dsw-static-amber-500); }
.tl-meta-sep { width: 2px; height: 2px; border-radius: 50%; background: var(--dsw-alias-label-caption); }
.tl-edited {
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--tl-accent-soft);
  color: var(--dsw-static-amber-600);
  font-size: 10px;
  line-height: 1.5;
}
.tl-actions { display: flex; align-items: center; gap: 3px; flex: none; opacity: .58; transition: opacity .14s ease; }
@media (hover: hover) {
  .tl-card:hover .tl-actions, .tl-card:focus-within .tl-actions { opacity: 1; }
}
@media (hover: none) {
  .tl-actions { opacity: 1; }
}
.tl-iconbtn {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
.tl-iconbtn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.tl-iconbtn[data-active='true'] { color: var(--dsw-static-amber-500); }
.tl-iconbtn[data-danger='true']:hover {
  background: var(--dsw-alias-interactive-bg-hover-danger);
  color: var(--dsw-alias-state-error-primary);
}
.tl-card-text {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
  overflow: hidden;
  margin: 9px 0 0;
  color: var(--dsw-alias-label-primary);
  font-size: 13.5px;
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.tl-card[data-expanded='true'] .tl-card-text {
  display: block;
  max-height: 420px;
  overflow-y: auto;
  padding-right: 5px;
}
.tl-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 7px;
}
.tl-expand {
  padding: 2px 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
}
.tl-expand:hover { color: var(--dsw-alias-label-primary); }
.tl-chars { color: var(--dsw-alias-label-caption); font-size: 11px; font-variant-numeric: tabular-nums; }
.tl-image-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  margin-top: 10px;
  padding: 0;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  background: var(--dsw-alias-bg-document-preview);
  overflow: hidden;
  cursor: zoom-in;
}
.tl-image-button:hover { border-color: var(--dsw-alias-border-l3); }
.tl-image-thumb { display: block; max-width: 100%; max-height: 250px; object-fit: contain; }
.tl-image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 120px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}
.tl-image-name {
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tl-lightbox {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--dsw-alias-bg-mask-3);
}
.tl-lightbox-panel {
  display: flex;
  flex-direction: column;
  width: min(92vw, 1100px);
  max-height: 88vh;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 14px;
  background: var(--dsw-alias-bg-base);
  overflow: hidden;
}
.tl-lightbox-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px 8px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
}
.tl-lightbox-title {
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tl-lightbox-body {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 160px;
  padding: 8px;
  overflow: auto;
  background: var(--dsw-alias-bg-document-preview);
}
.tl-lightbox-image { display: block; max-width: 100%; max-height: calc(88vh - 130px); object-fit: contain; }
.tl-lightbox-error { margin: 40px 0; color: var(--dsw-alias-label-tertiary); font-size: 12.5px; }
.tl-lightbox-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 12px;
  border-top: 1px solid var(--dsw-alias-border-l2);
}
.tl-lightbox-path {
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-caption);
  font-size: 10.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tl-image-dir-group { display: flex; align-items: center; gap: 8px; flex: 1 1 320px; flex-wrap: wrap; }
.tl-path-input {
  flex: 1 1 240px;
  min-width: 180px;
  min-height: 34px;
  box-sizing: border-box;
  padding: 0 9px;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 8px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
}
.tl-settings-message { margin: 8px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; }
.tl-edit-card { border-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-card-fill); }
.tl-edit-textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 180px;
  max-height: 420px;
  margin-top: 10px;
  resize: vertical;
  padding: 11px 12px;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13.5px;
  line-height: 1.65;
}
.tl-edit-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 9px;
}
.tl-edit-hint { color: var(--dsw-alias-label-caption); font-size: 11px; line-height: 1.5; }
.tl-edit-actions { display: flex; align-items: center; gap: 7px; margin-left: auto; }
.tl-empty {
  margin-top: 16px;
  padding: 44px 24px 46px;
  border: 1px dashed var(--dsw-alias-border-l3);
  border-radius: 16px;
  background: color-mix(in srgb, var(--dsw-alias-card-fill) 70%, transparent);
  text-align: center;
}
.tl-empty-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: 0 auto 12px;
  border-radius: 13px;
  color: var(--dsw-static-amber-600);
  background: var(--tl-accent-soft);
}
.tl-empty-title { margin: 0; font-size: 14px; font-weight: 600; }
.tl-empty-body { max-width: 430px; margin: 6px auto 0; color: var(--dsw-alias-label-tertiary); font-size: 12.5px; line-height: 1.65; }
.tl-loading { display: grid; gap: 9px; margin-top: 16px; }
.tl-skeleton {
  height: 82px;
  border-radius: 13px;
  background: var(--dsw-alias-bg-skeleton);
  animation: tl-pulse 1.4s ease-in-out infinite;
}
@keyframes tl-pulse { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .tl-skeleton { animation: none; }
  .tl-card, .tl-status, .tl-actions, .tl-switch, .tl-switch-knob, .tl-orb-main, .tl-orb-hide { transition: none; }
}
.tl-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
  padding: 9px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 9px;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-module-platform);
  font-size: 12px;
}
.tl-toast {
  position: fixed;
  left: 50%;
  bottom: 26px;
  z-index: 70;
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: min(90vw, 520px);
  padding: 10px 12px 10px 14px;
  transform: translateX(-50%);
  border: 1px solid var(--dsw-alias-border-inverted);
  border-radius: 10px;
  background: var(--dsw-alias-toast-bg);
  color: var(--dsw-alias-toast-label);
  font-size: 12.5px;
  line-height: 1.5;
  text-align: left;
}
.tl-toast-action {
  flex: none;
  min-height: 26px;
  padding: 0 8px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-toast-label) 26%, transparent);
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-toast-action);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.tl-toast-action:hover { background: color-mix(in srgb, var(--dsw-alias-toast-label) 12%, transparent); }
.tl-toast[data-tone='error'] {
  background: var(--dsw-alias-state-error-primary);
  color: var(--dsw-alias-label-on-color);
}
.tl-orb {
  --tl-orb-paper: var(--dsw-static-amber-100);
  --tl-orb-paper-mid: color-mix(in srgb, var(--dsw-static-amber-100) 65%, var(--dsw-static-amber-500));
  --tl-orb-paper-deep: color-mix(in srgb, var(--dsw-static-amber-100) 45%, var(--dsw-static-amber-500));
  --tl-orb-ink: var(--dsw-static-amber-900);
  position: fixed;
  right: 24px;
  bottom: 108px;
  z-index: 30;
  width: 54px;
  height: 54px;
  pointer-events: none;
  opacity: .5;
  filter: drop-shadow(0 6px 14px color-mix(in srgb, var(--dsw-static-amber-900) 32%, transparent));
  transition: opacity .16s ease;
}
.tl-orb:hover { opacity: .95; }
.tl-orb-main {
  position: relative;
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  padding: 0;
  border: 1.5px solid transparent;
  border-radius: 50%;
  background:
    linear-gradient(145deg, var(--tl-orb-paper), var(--tl-orb-paper-mid) 55%, var(--tl-orb-paper-deep)) padding-box,
    conic-gradient(from 210deg, var(--tl-orb-paper), var(--tl-orb-paper-mid), var(--tl-orb-paper-deep), var(--tl-orb-paper)) border-box;
  color: var(--tl-orb-ink);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--dsw-static-neutral-bluish-50) 58%, transparent),
    inset 0 -8px 14px color-mix(in srgb, var(--tl-orb-ink) 16%, transparent),
    0 0 0 1px color-mix(in srgb, var(--tl-orb-ink) 18%, transparent);
  cursor: pointer;
  pointer-events: auto;
  transition: transform .16s ease, box-shadow .16s ease;
}
.tl-orb-main::before {
  content: '';
  position: absolute;
  inset: 1.5px;
  border-radius: 50%;
  background: radial-gradient(circle at 28% 18%, color-mix(in srgb, var(--dsw-static-neutral-bluish-50) 52%, transparent), transparent 46%);
  pointer-events: none;
}
.tl-orb-main > svg { position: relative; z-index: 1; }
.tl-orb-main:hover {
  transform: translateY(-2px) scale(1.035);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--dsw-static-neutral-bluish-50) 66%, transparent),
    inset 0 -8px 14px color-mix(in srgb, var(--tl-orb-ink) 16%, transparent),
    0 0 0 1px color-mix(in srgb, var(--tl-orb-ink) 32%, transparent),
    0 8px 20px color-mix(in srgb, var(--dsw-static-amber-900) 26%, transparent);
}
.tl-orb-main:active { transform: translateY(0) scale(.97); }
.tl-orb-main:focus-visible,
.tl-orb-hide:focus-visible { outline: 2px solid var(--dsw-alias-link); outline-offset: 2px; }
.tl-orb-hide {
  position: absolute;
  top: -5px;
  left: -5px;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 19px;
  height: 19px;
  padding: 0;
  border: 1px solid color-mix(in srgb, var(--tl-orb-ink) 38%, transparent);
  border-radius: 50%;
  background: var(--tl-orb-paper);
  color: var(--tl-orb-ink);
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity .14s ease, color .14s ease;
}
.tl-orb:hover .tl-orb-hide,
.tl-orb:focus-within .tl-orb-hide { opacity: 1; pointer-events: auto; }
.tl-orb-hide:hover { color: var(--dsw-static-amber-600); }
.tl-orb-hide:disabled { opacity: .35; cursor: default; }
@media (hover: none) {
  .tl-orb-hide { opacity: 1; pointer-events: auto; }
}
.tl-footer {
  margin-top: 30px;
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
  line-height: 1.6;
  text-align: center;
}
@media (max-width: 720px) {
  .tl-page { padding: 22px 16px 40px; }
  html[data-platform='darwin'] .tl-page { padding-top: calc(22px + var(--dsh-frame-top-clearance, 0px)); }
  .tl-head { flex-direction: column; gap: 13px; }
  .tl-head-actions { justify-content: flex-start; padding-top: 0; }
  .tl-title { font-size: 20px; }
  .tl-rule { flex-wrap: wrap; padding: 14px; }
  .tl-rule-action { margin-left: 44px; }
  .tl-rule-body { font-size: 12px; }
  .tl-modebar { align-items: flex-start; flex-direction: column; gap: 10px; }
  .tl-segment { align-self: stretch; }
  .tl-segment button { flex: 1; }
  .tl-toolbar { gap: 8px; }
  .tl-tabs { order: 1; }
  .tl-toolbar-actions { order: 2; }
  .tl-search { order: 3; flex: 1 0 100%; max-width: none; margin-left: 0; }
  .tl-card { padding: 12px 13px 10px; }
  .tl-actions { opacity: 1; }
  .tl-settings-row { flex-direction: column; gap: 12px; }
  .tl-textarea { font-size: 16px; }
  .tl-edit-textarea { font-size: 16px; }
  .tl-orb { right: 16px; bottom: 96px; }
  .tl-lightbox { padding: 10px; }
  .tl-lightbox-panel { width: 96vw; max-height: 92vh; }
}
`

    function pad(value) {
      return String(value).padStart(2, '0')
    }

    function shortClock(timestamp) {
      const date = new Date(timestamp)
      return `${pad(date.getHours())}:${pad(date.getMinutes())}`
    }

    function sameLocalDay(left, right) {
      const a = new Date(left)
      const b = new Date(right)
      return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
    }

    function formatStamp(timestamp) {
      if (!Number.isFinite(timestamp)) return ''
      const date = new Date(timestamp)
      const time = shortClock(timestamp)
      return sameLocalDay(timestamp, Date.now())
        ? time
        : `${date.getMonth() + 1}/${date.getDate()} ${time}`
    }

    function formatDateTime(timestamp) {
      if (!Number.isFinite(timestamp)) return ''
      return new Intl.DateTimeFormat(undefined, {
        month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit',
      }).format(new Date(timestamp))
    }

    function formatNumber(value) {
      return new Intl.NumberFormat().format(value)
    }

    function formatBytes(bytes) {
      if (!Number.isFinite(bytes) || bytes < 0) return ''
      if (bytes < 1024) return `${formatNumber(bytes)} B`
      const units = ['KB', 'MB', 'GB']
      let value = bytes / 1024
      let unit = 0
      while (value >= 1024 && unit < units.length - 1) {
        value /= 1024
        unit += 1
      }
      return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value)} ${units[unit]}`
    }

    async function fetchImageObjectUrl(id, thumb) {
      const response = await fetch(`${API}image?id=${encodeURIComponent(id)}${thumb ? '&thumb=1' : ''}`, {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      if (!response.ok) throw new Error(`image ${response.status}`)
      return URL.createObjectURL(await response.blob())
    }

    function ImageThumb({ item, onOpen, t }) {
      const [url, setUrl] = useState(null)
      const [failed, setFailed] = useState(false)
      useEffect(() => {
        let disposed = false
        let objectUrl = ''
        void fetchImageObjectUrl(item.id, true).then((next) => {
          if (disposed) {
            URL.revokeObjectURL(next)
            return
          }
          objectUrl = next
          setUrl(next)
        }).catch(() => {
          if (!disposed) setFailed(true)
        })
        return () => {
          disposed = true
          if (objectUrl !== '') URL.revokeObjectURL(objectUrl)
        }
      }, [item.id])

      return h('button', {
        type: 'button',
        className: 'tl-image-button',
        title: t('image.preview'),
        'aria-label': t('image.preview'),
        onClick: onOpen,
      }, url === null
        ? h('span', { className: 'tl-image-placeholder' }, failed ? t('image.loadError') : t('image.loading'))
        : h('img', { className: 'tl-image-thumb', src: url, alt: item.fileName }))
    }

    function ImagePreview({ item, onClose, onCopyPath, t }) {
      const [url, setUrl] = useState(null)
      const [failed, setFailed] = useState(false)
      useEffect(() => {
        let disposed = false
        let objectUrl = ''
        void fetchImageObjectUrl(item.id, false).then((next) => {
          if (disposed) {
            URL.revokeObjectURL(next)
            return
          }
          objectUrl = next
          setUrl(next)
        }).catch(() => {
          if (!disposed) setFailed(true)
        })
        return () => {
          disposed = true
          if (objectUrl !== '') URL.revokeObjectURL(objectUrl)
        }
      }, [item.id])

      useEffect(() => {
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            onClose()
          }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
      }, [onClose])

      return h('div', {
        className: 'tl-lightbox',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': item.fileName,
        onClick: onClose,
      },
      h('div', { className: 'tl-lightbox-panel', onClick: event => event.stopPropagation() },
        h('div', { className: 'tl-lightbox-head' },
          h('span', { className: 'tl-lightbox-title', title: item.filePath }, item.fileName),
          h('button', {
            type: 'button',
            className: 'tl-iconbtn',
            title: t('image.close'),
            'aria-label': t('image.close'),
            autoFocus: true,
            onClick: onClose,
          }, h(CloseIcon, { size: 16 }))),
        h('div', { className: 'tl-lightbox-body' },
          failed
            ? h('p', { className: 'tl-lightbox-error' }, t('image.loadError'))
            : url === null
              ? h('p', { className: 'tl-lightbox-error' }, t('image.loading'))
              : h('img', { className: 'tl-lightbox-image', src: url, alt: item.fileName })),
        h('div', { className: 'tl-lightbox-foot' },
          h('span', { className: 'tl-lightbox-path', title: item.filePath }, item.filePath),
          h('button', {
            type: 'button',
            className: 'tl-ghost',
            onClick: onCopyPath,
          }, h(CopyIcon, { size: 14 }), t('action.copyPath')))))
    }

    function formatDuration(milliseconds, t) {
      const minutes = Math.max(0, Math.ceil(milliseconds / 60000))
      if (minutes <= 1) return t('duration.soon')
      const hours = Math.floor(minutes / 60)
      const rest = minutes % 60
      if (hours > 0 && rest > 0) return t('duration.hoursMinutes', { hours, minutes: rest })
      if (hours > 0) return t('duration.hours', { hours })
      return t('duration.minutes', { minutes })
    }

    function nextSettlementText(nextResetAt, t) {
      if (!Number.isFinite(nextResetAt)) return ''
      if (nextResetAt <= Date.now()) return t('settings.due')
      return `${t('settings.next', { time: formatDateTime(nextResetAt) })} · ${t('settings.remaining', { duration: formatDuration(nextResetAt - Date.now(), t) })}`
    }

    async function apiRequest(path, options) {
      const response = await fetch(API + path, {
        credentials: 'same-origin',
        cache: 'no-store',
        ...options,
      })
      let payload = null
      try { payload = await response.json() } catch { /* non-JSON error page */ }
      if (!response.ok) {
        const error = new Error(payload?.code || `http-${response.status}`)
        error.code = payload?.code || `http-${response.status}`
        throw error
      }
      return payload
    }

    function apiPost(path, body) {
      return apiRequest(path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      })
    }

    function errorMessage(error, t) {
      if (error?.code === 'too-large') return t('manual.tooLarge')
      if (error?.code === 'empty') return t('manual.empty')
      if (error?.code === 'duplicate-text') return t('edit.duplicate')
      return t('toast.error')
    }

    function useLibraryData() {
      const [state, setState] = useState(null)
      const [loading, setLoading] = useState(true)
      const [loadError, setLoadError] = useState(null)
      const [syncError, setSyncError] = useState(false)
      const revisionRef = useRef(null)
      const inFlight = useRef(null)
      const mounted = useRef(true)

      useEffect(() => {
        mounted.current = true
        return () => { mounted.current = false }
      }, [])

      const refresh = useCallback(async (force = false) => {
        if (inFlight.current !== null) {
          if (!force) return inFlight.current
          await inFlight.current.catch(() => {})
        }
        const run = (async () => {
          try {
            const query = !force && revisionRef.current !== null
              ? `?rev=${encodeURIComponent(revisionRef.current)}`
              : ''
            const payload = await apiRequest(`state${query}`, { headers: { accept: 'application/json' } })
            if (!mounted.current) return
            if (payload?.unchanged === true) {
              setState((current) => {
                if (current === null) return current
                const before = current.capture
                const after = payload.capture
                if (
                  before?.active === after?.active
                  && before?.supported === after?.supported
                  && before?.error === after?.error
                  && before?.mode === after?.mode
                ) return current
                return { ...current, capture: after, revision: payload.revision }
              })
              revisionRef.current = payload.revision
            } else if (payload?.ok === true) {
              revisionRef.current = payload.revision
              setState(payload)
            }
            setLoadError(null)
            setSyncError(false)
          } catch (error) {
            if (mounted.current) {
              setLoadError(error)
              setSyncError(true)
            }
          } finally {
            if (mounted.current) setLoading(false)
          }
        })()
        inFlight.current = run
        try { await run } finally {
          if (inFlight.current === run) inFlight.current = null
        }
      }, [])

      useEffect(() => {
        void refresh(true)
        const timer = setInterval(() => {
          if (!document.hidden) void refresh(false)
        }, 1500)
        const onVisible = () => { if (!document.hidden) void refresh(false) }
        document.addEventListener('visibilitychange', onVisible)
        return () => {
          clearInterval(timer)
          document.removeEventListener('visibilitychange', onVisible)
        }
      }, [refresh])

      return { state, setState, loading, loadError, syncError, refresh }
    }

    /** Tiny observable shared by the library page and the frame-wide orb. */
    function createFloatingStore() {
      let snapshot = { ready: false, visible: true, nativeOrb: false }
      const listeners = new Set()
      return {
        getSnapshot: () => snapshot,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        set(patch) {
          let changed = false
          const next = { ...snapshot }
          for (const key of Object.keys(patch)) {
            if (patch[key] !== snapshot[key]) {
              next[key] = patch[key]
              changed = true
            }
          }
          if (!changed) return
          snapshot = next
          for (const listener of listeners) listener()
        },
      }
    }

    function useFloating(store) {
      return React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
    }

    function StarIcon({ filled = false, size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24',
        fill: filled ? 'currentColor' : 'none',
        stroke: 'currentColor', strokeWidth: 1.7,
        strokeLinejoin: 'round', strokeLinecap: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M12 3.4l2.65 5.37 5.93.86-4.29 4.18 1.01 5.9L12 16.92l-5.3 2.79 1.01-5.9-4.29-4.18 5.93-.86z' }))
    }

    function CopyIcon({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
      h('rect', { x: 8.5, y: 8.5, width: 11, height: 11, rx: 2.2 }),
      h('path', { d: 'M15.5 8.5V6.8a2.3 2.3 0 0 0-2.3-2.3H6.8a2.3 2.3 0 0 0-2.3 2.3v6.4a2.3 2.3 0 0 0 2.3 2.3h1.7' }))
    }

    function TrashIcon({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
      h('path', { d: 'M4.5 7h15M9.5 7V5.2c0-.66.54-1.2 1.2-1.2h2.6c.66 0 1.2.54 1.2 1.2V7M7 7l.8 12.1c.05.77.7 1.4 1.5 1.4h5.4c.8 0 1.45-.63 1.5-1.4L17 7' }),
      h('path', { d: 'M10 11v5.5M14 11v5.5' }))
    }

    function PencilIcon({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
      h('path', { d: 'M4.8 19.2l1-4.1L16.4 4.5a2.1 2.1 0 0 1 3 0l.1.1a2.1 2.1 0 0 1 0 3L8.9 18.2l-4.1 1Z' }),
      h('path', { d: 'M14.8 6.1l3.1 3.1M5.8 15.1l3.1 3.1' }))
    }

    function SearchIcon({ size = 15 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true,
      },
      h('circle', { cx: 10.8, cy: 10.8, r: 6.4 }),
      h('path', { d: 'M15.6 15.6L20 20' }))
    }

    function CloseIcon({ size = 15 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M6 6l12 12M18 6L6 18' }))
    }

    function ArrowLeftIcon({ size = 15 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M19 12H5M11 6l-6 6 6 6' }))
    }

    function ClockIcon({ size = 17 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
      h('circle', { cx: 12, cy: 12, r: 8.4 }),
      h('path', { d: 'M12 7.6V12l3 1.8' }))
    }

    function LibraryIcon({ size = 18 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
      h('path', { d: 'M7 4.5h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z' }),
      h('path', { d: 'M8.6 9h6.8M8.6 12.5h6.8M8.6 16h4.2' }))
    }

    function IconButton({ label, onClick, children, active = false, danger = false, disabled = false }) {
      return h('button', {
        type: 'button',
        className: 'tl-iconbtn',
        title: label,
        'aria-label': label,
        'data-active': active || undefined,
        'data-danger': danger || undefined,
        disabled,
        onClick,
      }, children)
    }

    function StatusPill({ capture, t }) {
      let tone = 'busy'
      let text = t('capture.starting')
      if (capture?.mode === 'manual') {
        tone = 'idle'
        text = t('capture.manualState')
      } else if (capture?.error === 'item-too-large') {
        tone = 'warn'
        text = t('capture.error.item-too-large')
      } else if (capture?.error === 'image-too-large') {
        tone = 'warn'
        text = t('capture.error.image-too-large')
      } else if (capture?.error === 'image-save-failed') {
        tone = 'warn'
        text = t('capture.error.image-save-failed')
      } else if (capture?.error === 'capture-error') {
        tone = 'warn'
        text = t('capture.error.capture-error')
      } else if (capture?.active === true) {
        tone = 'live'
        text = t('capture.active')
      } else if (capture?.error === 'watcher-start-failed') {
        tone = 'warn'
        text = t('capture.error.watcher-start-failed')
      } else if (capture?.error === 'watcher-stopped') {
        tone = 'warn'
        text = t('capture.error.watcher-stopped')
      } else if (capture?.supported === false) {
        tone = 'warn'
        text = t('capture.fallback')
      }
      return h('span', { className: 'tl-status', 'data-tone': tone, role: 'status' },
        h('span', { className: 'tl-dot', 'aria-hidden': true }), text)
    }

    function RuleCard({ settings, nextResetAt, open, onToggle, onSaved, t }) {
      const time = `${pad(settings.resetHour)}:${pad(settings.resetMinute)}`
      const next = nextSettlementText(nextResetAt, t)
      return h(React.Fragment, null,
        h('section', { className: 'tl-rule', 'aria-label': t('settings.title') },
          h('span', { className: 'tl-rule-icon', 'aria-hidden': true }, h(ClockIcon, { size: 17 })),
          h('div', { className: 'tl-rule-copy' },
            h('h2', { className: 'tl-rule-title' }, t('rule.title', { time })),
            h('p', { className: 'tl-rule-body' }, t('rule.body')),
            next ? h('p', { className: 'tl-rule-next' }, next) : null),
          h('button', {
            type: 'button',
            className: 'tl-ghost tl-rule-action',
            'aria-expanded': open,
            onClick: onToggle,
          }, open ? t('action.cancel') : t('action.settings'))),
        open ? h(SettingsPanel, { settings, nextResetAt, onSaved, t }) : null)
    }

    function SettingsPanel({ settings, nextResetAt, onSaved, t }) {
      const current = `${pad(settings.resetHour)}:${pad(settings.resetMinute)}`
      const [draft, setDraft] = useState(current)
      const [saving, setSaving] = useState(false)
      const [message, setMessage] = useState('')
      const [imageDraft, setImageDraft] = useState(settings.imageDirectory ?? '')
      const [savingImage, setSavingImage] = useState(false)
      const [imageMessage, setImageMessage] = useState('')
      const [, setClockTick] = useState(0)
      useEffect(() => { setDraft(current) }, [current])
      useEffect(() => { setImageDraft(settings.imageDirectory ?? '') }, [settings.imageDirectory])
      useEffect(() => {
        const timer = setInterval(() => setClockTick(tick => tick + 1), 60_000)
        return () => clearInterval(timer)
      }, [])

      const save = async () => {
        if (!/^\d{2}:\d{2}$/.test(draft)) return
        const [hour, minute] = draft.split(':').map(Number)
        if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) return
        setSaving(true)
        setMessage('')
        try {
          await apiPost('settings', { resetHour: hour, resetMinute: minute })
          await onSaved?.()
          setMessage(t('settings.saved'))
        } catch {
          setMessage(t('settings.saveFailed'))
        } finally {
          setSaving(false)
        }
      }

      const next = nextSettlementText(nextResetAt, t)

      const saveImageDirectory = async () => {
        setSavingImage(true)
        setImageMessage('')
        try {
          await apiPost('settings', { imageDirectory: imageDraft.trim() })
          await onSaved?.()
          setImageMessage(t('settings.imageDirSaved'))
        } catch {
          setImageMessage(t('settings.imageDirFailed'))
        } finally {
          setSavingImage(false)
        }
      }

      return h('div', { className: 'tl-settings', role: 'group', 'aria-label': t('settings.title') },
        h('div', { className: 'tl-settings-row' },
          h('div', null,
            h('h3', { className: 'tl-settings-title' }, t('settings.resetLabel')),
            h('p', { className: 'tl-settings-hint' }, t('settings.resetHint'))),
          h('div', { className: 'tl-time-group' },
            h('input', {
              type: 'time',
              className: 'tl-time-input',
              value: draft,
              'aria-label': t('settings.resetLabel'),
              onChange: event => setDraft(event.target.value),
            }),
            h('button', {
              type: 'button',
              className: 'tl-primary',
              disabled: saving || draft === current || !/^\d{2}:\d{2}$/.test(draft),
              onClick: () => { void save() },
            }, saving ? t('action.save') : t('settings.save')))),
        h('div', { className: 'tl-presets' },
          h('span', null, `${t('settings.quick')}:`),
          ['00:00', '03:00', '06:00'].map(value => h('button', {
            key: value,
            type: 'button',
            className: 'tl-preset',
            onClick: () => setDraft(value),
          }, value))),
        h('div', { className: 'tl-settings-row' },
          h('div', null,
            h('h3', { className: 'tl-settings-title' }, t('settings.imageDirectory')),
            h('p', { className: 'tl-settings-hint' }, t('settings.imageDirHint'))),
          h('div', { className: 'tl-image-dir-group' },
            h('input', {
              type: 'text',
              className: 'tl-path-input',
              value: imageDraft,
              spellCheck: false,
              placeholder: t('settings.imageDirPlaceholder'),
              'aria-label': t('settings.imageDirectory'),
              onChange: event => setImageDraft(event.target.value),
              onKeyDown: (event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  if (!savingImage && imageDraft.trim() !== (settings.imageDirectory ?? '')) {
                    void saveImageDirectory()
                  }
                }
              },
            }),
            h('button', {
              type: 'button',
              className: 'tl-primary',
              disabled: savingImage || imageDraft.trim() === (settings.imageDirectory ?? ''),
              onClick: () => { void saveImageDirectory() },
            }, savingImage ? t('action.save') : t('settings.imageDirSave')))),
        imageMessage ? h('p', { className: 'tl-settings-message', 'aria-live': 'polite' }, imageMessage) : null,
        h('p', { className: 'tl-fineprint', 'aria-live': 'polite' },
          next,
          next ? ' · ' : '',
          t('settings.privacy'),
          message ? ` · ${message}` : ''))
    }

    function Composer({ value, onChange, onSave, saving, t }) {
      return h('section', { className: 'tl-composer', 'aria-label': t('manual.title') },
        h('textarea', {
          className: 'tl-textarea',
          value,
          rows: 4,
          placeholder: t('manual.placeholder'),
          'aria-label': t('manual.placeholder'),
          onChange: event => onChange(event.target.value),
        }),
        h('div', { className: 'tl-composer-foot' },
          h('span', { className: 'tl-counter' }, t('manual.counter', { count: formatNumber(value.length) })),
          h('button', {
            type: 'button',
            className: 'tl-primary',
            disabled: saving || value.trim().length === 0,
            onClick: onSave,
          }, saving ? t('action.save') : t('manual.save'))))
    }

    function EmptyState({ tab, query, mode, supported, onRetry, loadError, t }) {
      if (loadError) {
        return h('section', { className: 'tl-empty' },
          h('div', { className: 'tl-empty-icon', 'aria-hidden': true }, h(LibraryIcon, { size: 21 })),
          h('h2', { className: 'tl-empty-title' }, t('empty.loadError')),
          h('p', { className: 'tl-empty-body' }, t('empty.loadErrorHint')),
          h('button', { type: 'button', className: 'tl-primary', style: { marginTop: '14px' }, onClick: onRetry }, t('action.retry')))
      }
      const searching = query.trim().length > 0
      const title = searching
        ? t('empty.search.title')
        : tab === 'favorites' ? t('empty.favorites.title') : t('empty.today.title')
      const body = searching
        ? t('empty.search.query', { query: query.trim() })
        : tab === 'favorites'
          ? t('empty.favorites.body')
          : mode === 'manual'
            ? t('empty.today.manual')
            : supported === false
              ? t('empty.today.fallback')
              : t('empty.today.auto')
      return h('section', { className: 'tl-empty' },
        h('div', { className: 'tl-empty-icon', 'aria-hidden': true }, h(LibraryIcon, { size: 21 })),
        h('h2', { className: 'tl-empty-title' }, title),
        h('p', { className: 'tl-empty-body' }, body))
    }

    function ItemCard({
      item, expanded, editing, locked, editText, onEditTextChange, onBeginEdit, onSaveEdit, onCancelEdit,
      onToggleExpand, onCopy, onFavorite, onDelete, onOpenImage, tab, busy, t,
    }) {
      const textRef = useRef(null)
      const [clipped, setClipped] = useState(false)
      const isImage = item.kind === 'image'
      const text = isImage ? '' : (item.text || '')
      const previewLimit = 4000
      const overLimit = text.length > previewLimit
      const displayText = expanded
        ? text
        : (overLimit ? `${text.slice(0, previewLimit)}…` : text)
      const stamp = tab === 'favorites' && item.favoriteAt ? item.favoriteAt : item.createdAt
      const metaTime = tab === 'favorites' && item.favorite
        ? t('meta.favoriteAt', { time: formatStamp(stamp) })
        : formatStamp(stamp)

      // The CSS clamps at four lines. Detect an actual overflow so a narrow
      // window still offers "show full text" even when the character count is
      // modest; otherwise the user could never read the hidden tail.
      useEffect(() => {
        if (isImage || editing || expanded) return undefined
        const element = textRef.current
        if (element === null) return undefined
        const check = () => {
          setClipped(element.scrollHeight > element.clientHeight + 1)
        }
        check()
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(check) : null
        observer?.observe(element)
        window.addEventListener('resize', check)
        return () => {
          observer?.disconnect()
          window.removeEventListener('resize', check)
        }
      }, [isImage, editing, text, expanded, displayText])

      if (!isImage && editing) {
        const canSave = busy === null && editText.trim().length > 0
        return h('article', { className: 'tl-card tl-edit-card' },
          h('div', { className: 'tl-card-head' },
            h('div', { className: 'tl-meta' },
              h('span', { className: 'tl-source', 'data-source': item.source },
                item.source === 'manual' ? t('source.manual') : t('source.auto')),
              h('span', { className: 'tl-meta-sep', 'aria-hidden': true }),
              h('time', {
                dateTime: new Date(stamp).toISOString(),
                title: new Date(stamp).toLocaleString(),
              }, metaTime)),
            h('span', { className: 'tl-edit-hint' }, t('edit.title'))),
          h('textarea', {
            className: 'tl-edit-textarea',
            value: editText,
            autoFocus: true,
            'aria-label': t('edit.title'),
            onChange: event => onEditTextChange(event.target.value),
            onKeyDown: (event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                if (busy === null) onCancelEdit()
                return
              }
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault()
                if (canSave) onSaveEdit()
              }
            },
          }),
          h('div', { className: 'tl-edit-foot' },
            h('span', { className: 'tl-edit-hint' },
              `${t('manual.counter', { count: formatNumber(editText.length) })} · ${t('edit.hint')}`),
            h('div', { className: 'tl-edit-actions' },
              h('button', {
                type: 'button',
                className: 'tl-ghost',
                disabled: busy !== null,
                onClick: onCancelEdit,
              }, t('action.cancel')),
              h('button', {
                type: 'button',
                className: 'tl-primary',
                disabled: !canSave,
                onClick: onSaveEdit,
              }, t('edit.save')))))
      }

      if (isImage) {
        return h('article', { className: 'tl-card' },
          h('div', { className: 'tl-card-head' },
            h('div', { className: 'tl-meta' },
              h('span', { className: 'tl-source', 'data-source': item.source }, t('source.image')),
              h('span', { className: 'tl-meta-sep', 'aria-hidden': true }),
              h('time', {
                dateTime: new Date(stamp).toISOString(),
                title: new Date(stamp).toLocaleString(),
              }, metaTime),
              h('span', { className: 'tl-meta-sep', 'aria-hidden': true }),
              h('span', null, t('meta.image', {
                width: item.width ?? 0,
                height: item.height ?? 0,
                size: formatBytes(item.bytes),
              }))),
            h('div', { className: 'tl-actions' },
              h(IconButton, {
                label: item.favorite ? t('action.unfavorite') : t('action.favorite'),
                active: item.favorite,
                disabled: busy !== null,
                onClick: onFavorite,
              }, h(StarIcon, { filled: item.favorite, size: 16 })),
              h(IconButton, {
                label: t('action.copyPath'),
                disabled: busy !== null,
                onClick: onCopy,
              }, h(CopyIcon, { size: 16 })),
              h(IconButton, {
                label: t('action.delete'),
                danger: true,
                disabled: busy !== null,
                onClick: onDelete,
              }, h(TrashIcon, { size: 16 })))),
          h(ImageThumb, { item, onOpen: onOpenImage, t }),
          h('div', { className: 'tl-card-foot' },
            h('span', { className: 'tl-image-name', title: item.filePath }, item.fileName),
            h('span', { className: 'tl-chars' }, formatBytes(item.bytes))))
      }

      const showToggle = expanded || clipped || overLimit || text.length > 60
        || text.split('\n').length > 4

      return h('article', { className: 'tl-card', 'data-expanded': expanded || undefined },
        h('div', { className: 'tl-card-head' },
          h('div', { className: 'tl-meta' },
            h('span', { className: 'tl-source', 'data-source': item.source },
              item.source === 'manual' ? t('source.manual') : t('source.auto')),
            h('span', { className: 'tl-meta-sep', 'aria-hidden': true }),
            h('time', {
              dateTime: new Date(stamp).toISOString(),
              title: new Date(stamp).toLocaleString(),
            }, metaTime),
            item.updatedAt
              ? h('span', {
                className: 'tl-edited',
                title: new Date(item.updatedAt).toLocaleString(),
              }, t('meta.edited'))
              : null),
          h('div', { className: 'tl-actions' },
            h(IconButton, {
              label: item.favorite ? t('action.unfavorite') : t('action.favorite'),
              active: item.favorite,
              disabled: busy !== null,
              onClick: onFavorite,
            }, h(StarIcon, { filled: item.favorite, size: 16 })),
            h(IconButton, {
              label: t('action.copy'),
              disabled: busy !== null,
              onClick: onCopy,
            }, h(CopyIcon, { size: 16 })),
            h(IconButton, {
              label: locked ? t('edit.locked') : t('action.edit'),
              disabled: busy !== null || locked,
              onClick: onBeginEdit,
            }, h(PencilIcon, { size: 16 })),
            h(IconButton, {
              label: t('action.delete'),
              danger: true,
              disabled: busy !== null,
              onClick: onDelete,
            }, h(TrashIcon, { size: 16 })))),
        h('div', { className: 'tl-card-text', ref: textRef }, displayText),
        h('div', { className: 'tl-card-foot' },
          showToggle
            ? h('button', {
              type: 'button',
              className: 'tl-expand',
              'aria-expanded': expanded,
              onClick: onToggleExpand,
            }, expanded ? t('action.collapse') : t('action.expand'))
            : h('span', null),
          h('span', { className: 'tl-chars' }, t('meta.chars', { count: formatNumber(text.length) }))))
    }

    function TextLibraryPage(props) {
      const t = props.t
      const { state, loading, loadError, syncError, refresh } = useLibraryData()
      const [tab, setTab] = useState('today')
      const [query, setQuery] = useState('')
      const [expanded, setExpanded] = useState(() => new Set())
      const [manualText, setManualText] = useState('')
      const [settingsOpen, setSettingsOpen] = useState(false)
      const [editingId, setEditingId] = useState(null)
      const [editText, setEditText] = useState('')
      const [previewImage, setPreviewImage] = useState(null)
      const [busy, setBusy] = useState(null)
      const [toast, setToast] = useState(null)
      const [clipboardDenied, setClipboardDenied] = useState(false)
      const [, setClockTick] = useState(0)
      const toastTimer = useRef(null)
      const settlementRef = useRef(0)
      const settlementSeen = useRef(false)

      const showToast = useCallback((message, tone = 'info', action = null) => {
        if (toastTimer.current !== null) clearTimeout(toastTimer.current)
        setToast({ message, tone, id: Date.now(), action })
        toastTimer.current = setTimeout(() => {
          toastTimer.current = null
          setToast(null)
        }, action ? 8000 : 3000)
      }, [])

      useEffect(() => () => {
        if (toastTimer.current !== null) clearTimeout(toastTimer.current)
      }, [])

      useEffect(() => {
        const timer = setInterval(() => setClockTick(tick => tick + 1), 60_000)
        return () => clearInterval(timer)
      }, [])

      const settlementAt = state?.lastSettlement?.at ?? null
      const settlementRemoved = state?.lastSettlement?.removed ?? 0
      useEffect(() => {
        if (state === null) return
        if (!settlementSeen.current) {
          settlementSeen.current = true
          settlementRef.current = settlementAt ?? 0
          return
        }
        if (settlementAt !== null && settlementAt > settlementRef.current) {
          settlementRef.current = settlementAt
          if (settlementRemoved > 0) showToast(t('toast.settled', { count: settlementRemoved }))
        }
      }, [state, settlementAt, settlementRemoved, showToast, t])

      const items = state?.items ?? []
      const settings = state?.settings ?? { captureMode: 'auto', resetHour: 0, resetMinute: 0, showFloatingButton: true, imageDirectory: '' }
      const capture = state?.capture ?? { supported: true, active: false, error: null, mode: settings.captureMode }
      const todayItems = useMemo(() => items.filter(item => !item.favorite), [items])
      const favoriteItems = useMemo(() => items.filter(item => item.favorite), [items])

      useEffect(() => {
        if (state === null) return
        props.floating?.set({
          ready: true,
          visible: state.settings.showFloatingButton !== false,
        })
      }, [props.floating, state, todayItems.length, favoriteItems.length])

      useEffect(() => {
        if (editingId === null || state === null) return
        if (!state.items.some(item => item.id === editingId)) {
          setEditingId(null)
          setEditText('')
        }
      }, [editingId, state])

      useEffect(() => {
        if (previewImage === null || state === null) return
        if (!state.items.some(item => item.id === previewImage.id)) setPreviewImage(null)
      }, [previewImage, state])

      const baseItems = tab === 'today' ? todayItems : favoriteItems
      const normalizedQuery = query.trim().toLowerCase()
      const visibleItems = useMemo(() => normalizedQuery.length === 0
        ? baseItems
        : baseItems.filter((item) => {
          const searchable = item.kind === 'image'
            ? `${item.fileName} ${item.width}×${item.height}`
            : item.text
          return searchable.toLowerCase().includes(normalizedQuery)
        }), [baseItems, normalizedQuery])

      // On platforms without a background watcher, capture copies made in this
      // page as a best-effort fallback. The native watcher, when active, owns
      // capture and this listener stays detached.
      useEffect(() => {
        if (settings.captureMode !== 'auto' || capture.active) return undefined
        let disposed = false
        const submitCaptured = async (text) => {
          if (disposed || !text || text.trim().length === 0) return
          try {
            await apiPost('add', { text, source: 'auto' })
            await refresh(true)
            setClipboardDenied(false)
          } catch {
            if (!disposed) setClipboardDenied(true)
          }
        }
        const onCopy = (event) => {
          const selected = event.clipboardData?.getData('text/plain') ?? ''
          if (selected !== '') {
            void submitCaptured(selected)
            return
          }
          setTimeout(async () => {
            if (disposed) return
            try {
              const text = await navigator.clipboard.readText()
              await submitCaptured(text)
            } catch {
              if (!disposed) setClipboardDenied(true)
            }
          }, 90)
        }
        window.addEventListener('copy', onCopy, true)
        return () => {
          disposed = true
          window.removeEventListener('copy', onCopy, true)
        }
      }, [settings.captureMode, capture.active, refresh])

      const copyItem = async (item) => {
        const value = item.kind === 'image' ? item.filePath : item.text
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(value)
          } else {
            const area = document.createElement('textarea')
            area.value = value
            area.setAttribute('readonly', '')
            area.style.position = 'fixed'
            area.style.opacity = '0'
            document.body.appendChild(area)
            area.select()
            document.execCommand('copy')
            area.remove()
          }
          showToast(item.kind === 'image' ? t('toast.pathCopied') : t('action.copied'))
        } catch {
          showToast(t('action.copyFailed'), 'error')
        }
      }

      const toggleFavorite = async (item) => {
        if (busy !== null) return
        setBusy(`favorite:${item.id}`)
        try {
          await apiPost('favorite', { id: item.id, favorite: !item.favorite })
          await refresh(true)
          showToast(item.favorite ? t('toast.unfavorited') : t('toast.favorited'))
        } catch (error) {
          showToast(errorMessage(error, t), 'error')
        } finally {
          setBusy(null)
        }
      }

      const undoLast = async (id) => {
        try {
          const result = await apiPost('undo', { id })
          await refresh(true)
          showToast(result.restored > 0 ? t('toast.undone', { count: result.restored }) : t('toast.undoEmpty'))
        } catch (error) {
          showToast(error?.code === 'undo-unavailable' ? t('toast.undoExpired') : errorMessage(error, t), 'error')
        }
      }

      const deleteItem = async (item) => {
        if (busy !== null) return
        setBusy(`delete:${item.id}`)
        try {
          const result = await apiPost('delete', { id: item.id })
          await refresh(true)
          showToast(t('toast.deleted'), 'info', result.undoId
            ? { label: t('action.undo'), run: () => { void undoLast(result.undoId) } }
            : null)
        } catch (error) {
          showToast(errorMessage(error, t), 'error')
        } finally {
          setBusy(null)
        }
      }

      const clearToday = async () => {
        if (busy !== null) return
        setBusy('clear')
        try {
          const result = await apiPost('clear', {})
          await refresh(true)
          showToast(
            result.removed > 0 ? t('toast.cleared', { count: result.removed }) : t('toast.clearEmpty'),
            'info',
            result.undoId
              ? { label: t('action.undo'), run: () => { void undoLast(result.undoId) } }
              : null,
          )
        } catch (error) {
          showToast(errorMessage(error, t), 'error')
        } finally {
          setBusy(null)
        }
      }

      const saveManual = async () => {
        if (busy !== null || manualText.trim().length === 0) {
          if (manualText.trim().length === 0) showToast(t('manual.empty'), 'error')
          return
        }
        setBusy('add')
        try {
          const result = await apiPost('add', { text: manualText, source: 'manual' })
          setManualText('')
          await refresh(true)
          showToast(result.unchanged ? t('manual.favoriteExists') : t('manual.saved'))
        } catch (error) {
          showToast(errorMessage(error, t), 'error')
        } finally {
          setBusy(null)
        }
      }

      const changeMode = async (mode) => {
        if (busy !== null || settings.captureMode === mode) return
        setBusy('mode')
        try {
          await apiPost('settings', { captureMode: mode })
          await refresh(true)
          showToast(mode === 'manual' ? t('capture.switchedManual') : t('capture.switchedAuto'))
        } catch (error) {
          showToast(errorMessage(error, t), 'error')
        } finally {
          setBusy(null)
        }
      }

      const toggleExpanded = (id) => {
        setExpanded((current) => {
          const next = new Set(current)
          if (next.has(id)) next.delete(id)
          else next.add(id)
          return next
        })
      }

      const beginEdit = (item) => {
        if (busy !== null || (editingId !== null && editingId !== item.id)) return
        setEditingId(item.id)
        setEditText(item.text)
      }

      const cancelEdit = () => {
        if (busy !== null) return
        setEditingId(null)
        setEditText('')
      }

      const saveEdit = async () => {
        if (editingId === null || busy !== null) return
        if (editText.trim().length === 0) {
          showToast(t('edit.empty'), 'error')
          return
        }
        setBusy('edit')
        try {
          await apiPost('edit', { id: editingId, text: editText })
          await refresh(true)
          setEditingId(null)
          setEditText('')
          showToast(t('edit.saved'))
        } catch (error) {
          showToast(errorMessage(error, t), 'error')
        } finally {
          setBusy(null)
        }
      }

      const changeFloating = async (visible) => {
        if (busy !== null) return
        setBusy('floating')
        try {
          await apiPost('settings', { showFloatingButton: visible })
          props.floating?.set({ visible })
          await refresh(true)
          showToast(visible ? t('toast.floatingShown') : t('toast.floatingHidden'))
        } catch {
          showToast(t('toast.floatingError'), 'error')
        } finally {
          setBusy(null)
        }
      }

      const totalToday = todayItems.length
      const totalFavorites = favoriteItems.length
      const closePage = () => {
        if (editingId !== null) {
          showToast(t('edit.locked'), 'error')
          return
        }
        props.onClose()
      }

      return h('div', { className: 'tl-page' },
        h('div', { className: 'tl-shell' },
          h('header', { className: 'tl-head' },
            h('div', { className: 'tl-heading' },
              h('div', { className: 'tl-eyebrow' }, t('app.local')),
              h('h1', { className: 'tl-title' }, t('app.title')),
              h('p', { className: 'tl-subtitle' }, t('app.subtitle'))),
            h('div', { className: 'tl-head-actions' },
              h(StatusPill, { capture, t }),
              h('button', {
                type: 'button',
                className: 'tl-ghost',
                title: editingId !== null ? t('edit.locked') : undefined,
                onClick: closePage,
              }, h(ArrowLeftIcon, { size: 14 }), t('action.close')))),
          h(RuleCard, {
            settings,
            nextResetAt: state?.nextResetAt,
            open: settingsOpen,
            onToggle: () => setSettingsOpen(open => !open),
            onSaved: () => refresh(true),
            t,
          }),
          h('div', { className: 'tl-floating-setting' },
            h('span', { className: 'tl-settings-title' }, t('settings.floating')),
            h('span', { className: 'tl-switch-label' },
              settings.showFloatingButton !== false ? t('settings.floatingOn') : t('settings.floatingOff'),
              h('button', {
                type: 'button',
                role: 'switch',
                className: 'tl-switch',
                'aria-checked': settings.showFloatingButton !== false,
                'aria-label': t('settings.floating'),
                disabled: busy !== null,
                onClick: () => { void changeFloating(settings.showFloatingButton === false) },
              }, h('span', { className: 'tl-switch-knob' })))),
          h('div', { className: 'tl-modebar' },
            h('span', { className: 'tl-mode-title' }, t('mode.title')),
            h('div', { className: 'tl-segment', role: 'group', 'aria-label': t('mode.title') },
              h('button', {
                type: 'button',
                'aria-pressed': settings.captureMode === 'auto',
                disabled: busy !== null,
                onClick: () => { void changeMode('auto') },
              }, t('capture.auto')),
              h('button', {
                type: 'button',
                'aria-pressed': settings.captureMode === 'manual',
                disabled: busy !== null,
                onClick: () => { void changeMode('manual') },
              }, t('capture.manual')))),
          settings.captureMode === 'auto' && (capture.supported === false || clipboardDenied)
            ? h('div', { className: 'tl-banner' },
              capture.supported === false ? t('capture.fallbackHint') : t('capture.permissionHint'))
            : null,
          syncError && state !== null
            ? h('div', { className: 'tl-banner' }, t('sync.error'))
            : null,
          settings.captureMode === 'manual'
            ? h(Composer, {
              value: manualText,
              onChange: setManualText,
              onSave: () => { void saveManual() },
              saving: busy === 'add',
              t,
            })
            : null,
          h('div', { className: 'tl-toolbar' },
            h('div', { className: 'tl-tabs', role: 'group', 'aria-label': t('app.title') },
              h('button', {
                type: 'button',
                className: 'tl-tab',
                'aria-pressed': tab === 'today',
                onClick: () => setTab('today'),
              }, t('tab.today'), h('span', { className: 'tl-tab-count' }, totalToday)),
              h('button', {
                type: 'button',
                className: 'tl-tab',
                'aria-pressed': tab === 'favorites',
                onClick: () => setTab('favorites'),
              }, t('tab.favorites'), h('span', { className: 'tl-tab-count' }, totalFavorites))),
            h('div', { className: 'tl-search' },
              h('span', { className: 'tl-search-icon', 'aria-hidden': true }, h(SearchIcon, { size: 15 })),
              h('input', {
                type: 'search',
                value: query,
                placeholder: t('search.placeholder'),
                'aria-label': t('search.placeholder'),
                onChange: event => setQuery(event.target.value),
              }),
              query.length > 0
                ? h('button', {
                  type: 'button',
                  className: 'tl-search-clear',
                  title: t('search.clear'),
                  'aria-label': t('search.clear'),
                  onClick: () => setQuery(''),
                }, h(CloseIcon, { size: 13 }))
                : null),
            h('div', { className: 'tl-toolbar-actions' },
              tab === 'today'
                ? h('button', {
                  type: 'button',
                  className: 'tl-danger',
                  title: editingId !== null ? t('edit.locked') : undefined,
                  disabled: busy !== null || totalToday === 0 || editingId !== null,
                  onClick: () => { void clearToday() },
                }, t('action.clear'))
                : null)),
          loading && state === null
            ? h('div', { className: 'tl-loading', 'aria-label': t('empty.loading') },
              h('div', { className: 'tl-skeleton' }),
              h('div', { className: 'tl-skeleton', style: { height: '112px' } }),
              h('div', { className: 'tl-skeleton' }))
            : loadError && state === null
              ? h(EmptyState, { tab, query, mode: settings.captureMode, supported: capture.supported, onRetry: () => { void refresh(true) }, loadError, t })
              : visibleItems.length === 0
                ? h(EmptyState, { tab, query, mode: settings.captureMode, supported: capture.supported, onRetry: () => { void refresh(true) }, loadError: null, t })
                : h('div', { className: 'tl-list', role: 'list' },
                  visibleItems.map(item => h('div', { key: item.id, role: 'listitem' },
                    h(ItemCard, {
                      item,
                      tab,
                      expanded: expanded.has(item.id),
                      editing: editingId === item.id,
                      locked: editingId !== null && editingId !== item.id,
                      editText: editingId === item.id ? editText : '',
                      onEditTextChange: setEditText,
                      onBeginEdit: () => beginEdit(item),
                      onSaveEdit: () => { void saveEdit() },
                      onCancelEdit: cancelEdit,
                      busy,
                      onToggleExpand: () => toggleExpanded(item.id),
                      onCopy: () => { void copyItem(item) },
                      onFavorite: () => { void toggleFavorite(item) },
                      onDelete: () => { void deleteItem(item) },
                      onOpenImage: () => setPreviewImage(item),
                      t,
                    })))),
          h('footer', { className: 'tl-footer' }, t('footer.local'))),
        previewImage
          ? h(ImagePreview, {
            item: previewImage,
            onClose: () => setPreviewImage(null),
            onCopyPath: () => { void copyItem(previewImage) },
            t,
          })
          : null,
        toast
          ? h('div', {
            className: 'tl-toast',
            'data-tone': toast.tone,
            role: toast.tone === 'error' ? 'alert' : 'status',
            'aria-live': toast.tone === 'error' ? 'assertive' : 'polite',
          },
          h('span', null, toast.message),
          toast.action
            ? h('button', {
              type: 'button',
              className: 'tl-toast-action',
              onClick: () => {
                const action = toast.action
                if (toastTimer.current !== null) clearTimeout(toastTimer.current)
                toastTimer.current = null
                setToast(null)
                if (action) void action.run()
              },
            }, toast.action.label)
            : null)
          : null)
    }

    function OrbGlyph({ size = 30 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true,
      },
      h('defs', null,
        h('linearGradient', { id: 'tl-orb-glyph', x1: '0', y1: '0', x2: '1', y2: '1' },
          h('stop', { offset: '0', stopColor: '#5A432B' }),
          h('stop', { offset: '0.55', stopColor: '#745638' }),
          h('stop', { offset: '1', stopColor: '#8A6840' }))),
      h('path', {
        d: 'M8 4h9a3 3 0 0 1 3 3v9',
        stroke: 'url(#tl-orb-glyph)', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'M5 8h9a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3Z',
        stroke: 'url(#tl-orb-glyph)', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round',
        fill: 'rgba(90,67,43,0.10)',
      }),
      h('path', {
        d: 'M8.5 12h5M8.5 15.5h4',
        stroke: 'url(#tl-orb-glyph)', strokeWidth: 1.45, strokeLinecap: 'round',
      }),
      h('path', {
        d: 'M19.2 3.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z',
        fill: '#C9863B',
      }))
    }

    function TextLibraryOrb(props) {
      const floating = useFloating(props.floating)
      const libraryActive = props.usePanelInfo(info => info.activePanelId === PANEL_ID)
      const activeRef = useRef(libraryActive)
      activeRef.current = libraryActive
      const openRef = useRef(props.open)
      openRef.current = props.open
      const lastOpenRequest = useRef(null)
      const [hiding, setHiding] = useState(false)

      useEffect(() => {
        let disposed = false
        const load = async () => {
          try {
            const summary = await apiRequest('summary', { headers: { accept: 'application/json' } })
            if (disposed) return
            const request = Number(summary.openRequest) || 0
            if (lastOpenRequest.current === null) {
              lastOpenRequest.current = request
            } else {
              if (request < lastOpenRequest.current) lastOpenRequest.current = request
              if (request > lastOpenRequest.current) {
                lastOpenRequest.current = request
                if (!activeRef.current) openRef.current?.()
              }
            }
            props.floating.set({
              ready: true,
              ...(activeRef.current ? {} : { visible: summary.showFloatingButton !== false }),
              nativeOrb: summary.nativeOrb === true,
            })
          } catch {
            // Keep the last known state; the next interval retries.
          }
        }
        void load()
        const timer = setInterval(() => { void load() }, 1000)
        return () => {
          disposed = true
          clearInterval(timer)
        }
      }, [props.floating])

      if (!floating.ready || !floating.visible || floating.nativeOrb || libraryActive) return null
      const label = props.t('orb.open')

      const hide = async (event) => {
        event.stopPropagation()
        if (hiding) return
        setHiding(true)
        try {
          await apiPost('settings', { showFloatingButton: false })
          props.floating.set({ visible: false })
        } catch {
          // Leave the orb visible when the setting could not be saved.
        } finally {
          setHiding(false)
        }
      }

      return h('div', { className: 'tl-orb' },
        h('button', {
          type: 'button',
          className: 'tl-orb-main',
          title: label,
          'aria-label': label,
          onClick: props.open,
        },
        h(OrbGlyph, { size: 26 })),
        h('button', {
          type: 'button',
          className: 'tl-orb-hide',
          title: props.t('orb.hide'),
          'aria-label': props.t('orb.hide'),
          disabled: hiding,
          onClick: event => { void hide(event) },
        }, h(CloseIcon, { size: 10 })))
    }

    function TextLibraryIcon({ size }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { d: 'M7.2 4.4h9.6a2 2 0 0 1 2 2v13.2a2 2 0 0 1-2 2H7.2a2 2 0 0 1-2-2V6.4a2 2 0 0 1 2-2Z' }),
      h('path', { d: 'M8.7 8.8h6.6M8.7 12.3h6.6M8.7 15.8h3.9' }),
      h('path', { d: 'M16.7 10.4l1.1 2.2 2.4.35-1.75 1.7.42 2.4-2.17-1.14-2.17 1.14.42-2.4-1.75-1.7 2.4-.35z', fill: 'currentColor', stroke: 'none' }))
    }

    return {
      inject: ['slots', 'locale', 'layout'],
      apply(ctx) {
        ctx.effect(() => {
          if (typeof document === 'undefined' || !document.head) return undefined
          const style = document.createElement('style')
          style.setAttribute('data-text-library', 'styles')
          style.textContent = CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'text-library: styles')
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'text-library: dictionaries')
        const t = ctx.locale.bind(NS)
        const floating = createFloatingStore()
        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({ onClose: () => ctx.layout.selectPanel(null), floating }),
        }, TextLibraryPage)), 'text-library: main page')
        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'text-library.orb',
          order: 60,
          locale: NS,
          inject: () => ({ floating, open: () => ctx.layout.selectPanel(PANEL_ID) }),
        }, TextLibraryOrb)), 'text-library: floating button')
        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 20,
          locale: NS,
          label: () => t('panel.label'),
        }, TextLibraryIcon)), 'text-library: sidebar entry')
      },
    }
  },
})
