import {
  KeyboardAutomation,
  MouseAutomation,
  ScreenAutomation,
  ClipboardAutomation,
} from '../../interfaces/automation.js';
import { AutomationProvider } from '../../interfaces/provider.js';
import {
  KeyboardInput,
  KeyCombination,
  KeyHoldOperation,
  ScreenshotOptions,
  ClipboardInput,
  MousePosition,
} from '../../types/common.js';
import { WindowsControlResponse } from '../../types/responses.js';

/**
 * Mock automation provider for testing on non-Windows platforms
 * This provider simulates the interface without actual system interaction
 */

function createSuccessResponse(message: string, data?: unknown): WindowsControlResponse {
  return { success: true, message, data };
}

function createFailureResponse(message: string): WindowsControlResponse {
  return { success: false, message };
}

export class MockKeyboardProvider implements KeyboardAutomation {
  typeText(input: KeyboardInput): WindowsControlResponse {
    return createSuccessResponse(`Mock: Typed text "${input.text}"`);
  }

  pressKey(key: string): WindowsControlResponse {
    return createSuccessResponse(`Mock: Pressed key "${key}"`);
  }

  async pressKeyCombination(combination: KeyCombination): Promise<WindowsControlResponse> {
    return createSuccessResponse(`Mock: Pressed key combination "${combination.keys.join('+')}"`);
  }

  async holdKey(operation: KeyHoldOperation): Promise<WindowsControlResponse> {
    const action = operation.state === 'down' ? 'Held' : 'Released';
    const duration = operation.duration ? ` for ${operation.duration}ms` : '';
    return createSuccessResponse(`Mock: ${action} key "${operation.key}"${duration}`);
  }
}

export class MockMouseProvider implements MouseAutomation {
  moveMouse(position: MousePosition): WindowsControlResponse {
    return createSuccessResponse(`Mock: Moved mouse to (${position.x}, ${position.y})`);
  }

  clickMouse(button?: 'left' | 'right' | 'middle'): WindowsControlResponse {
    return createSuccessResponse(`Mock: Clicked ${button || 'left'} button`);
  }

  doubleClick(position?: MousePosition): WindowsControlResponse {
    if (position) {
      return createSuccessResponse(`Mock: Double clicked at (${position.x}, ${position.y})`);
    }
    return createSuccessResponse('Mock: Double clicked');
  }

  getCursorPosition(): WindowsControlResponse {
    return createSuccessResponse('', { x: 0, y: 0 });
  }

  scrollMouse(amount: number): WindowsControlResponse {
    return createSuccessResponse(`Mock: Scrolled ${amount} units`);
  }

  dragMouse(
    from: MousePosition,
    to: MousePosition,
    button?: 'left' | 'right' | 'middle',
  ): WindowsControlResponse {
    return createSuccessResponse(
      `Mock: Dragged from (${from.x}, ${from.y}) to (${to.x}, ${to.y}) with ${button || 'left'} button`,
    );
  }

  clickAt(x: number, y: number, button?: 'left' | 'right' | 'middle'): WindowsControlResponse {
    return createSuccessResponse(`Mock: Clicked at (${x}, ${y}) with ${button || 'left'} button`);
  }
}

export class MockScreenProvider implements ScreenAutomation {
  getScreenSize(): WindowsControlResponse {
    return createSuccessResponse('', { width: 1920, height: 1080 });
  }

  getActiveWindow(): WindowsControlResponse {
    return createSuccessResponse('Mock active window', {
      title: 'Mock Window',
      position: { x: 0, y: 0 },
      size: { width: 1920, height: 1080 },
    });
  }

  focusWindow(title: string): WindowsControlResponse {
    return createSuccessResponse(`Mock: Focused window "${title}"`);
  }

  async resizeWindow(title: string, width: number, height: number): Promise<WindowsControlResponse> {
    return createSuccessResponse(`Mock: Resized window "${title}" to ${width}x${height}`);
  }

  async repositionWindow(title: string, x: number, y: number): Promise<WindowsControlResponse> {
    return createSuccessResponse(`Mock: Repositioned window "${title}" to (${x}, ${y})`);
  }

  async getScreenshot(options?: ScreenshotOptions): Promise<WindowsControlResponse> {
    // Return a minimal 1x1 PNG as base64
    const minimalPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z/C/HgAGgwJ/lK3Q6wAAAABJRU5ErkJggg==';
    return createSuccessResponse('Mock screenshot', {
      screenshot: minimalPng,
      timestamp: new Date().toISOString(),
      encoding: 'base64',
    });
  }
}

export class MockClipboardProvider implements ClipboardAutomation {
  async getClipboardContent(): Promise<WindowsControlResponse> {
    return createSuccessResponse('Mock clipboard content', { text: 'Mock clipboard content' });
  }

  async setClipboardContent(input: ClipboardInput): Promise<WindowsControlResponse> {
    return createSuccessResponse(`Mock: Wrote "${input.text}" to clipboard`);
  }

  async hasClipboardText(): Promise<WindowsControlResponse> {
    return createSuccessResponse('Mock has text', { hasText: true });
  }

  async clearClipboard(): Promise<WindowsControlResponse> {
    return createSuccessResponse('Mock: Cleared clipboard');
  }
}

/**
 * Mock automation provider that implements all automation interfaces
 * Used for testing on non-Windows platforms
 */
export class MockProvider implements AutomationProvider {
  keyboard: KeyboardAutomation;
  mouse: MouseAutomation;
  screen: ScreenAutomation;
  clipboard: ClipboardAutomation;

  constructor() {
    this.keyboard = new MockKeyboardProvider();
    this.mouse = new MockMouseProvider();
    this.screen = new MockScreenProvider();
    this.clipboard = new MockClipboardProvider();
  }
}