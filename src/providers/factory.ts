import { AutomationProvider } from '../interfaces/provider.js';
import { MockProvider } from './mock/index.js';
import { registry } from './registry.js';
import { AutomationConfig } from '../config.js';
import {
  KeyboardAutomation,
  MouseAutomation,
  ScreenAutomation,
  ClipboardAutomation,
} from '../interfaces/automation.js';

// Import individual providers
import { PowerShellClipboardProvider } from './clipboard/powershell/index.js';
import { ClipboardyProvider } from './clipboard/clipboardy/index.js';

// Cache to store provider instances
const providerCache: Record<string, AutomationProvider> = {};

/**
 * Initialize the provider registry with available providers
 */
export function initializeProviders(): void {
  // Register clipboard providers
  registry.registerClipboard('powershell', new PowerShellClipboardProvider());
  registry.registerClipboard('clipboardy', new ClipboardyProvider());
}

/**
 * Composite provider that allows mixing different component providers
 */
class CompositeProvider implements AutomationProvider {
  keyboard: KeyboardAutomation;
  mouse: MouseAutomation;
  screen: ScreenAutomation;
  clipboard: ClipboardAutomation;

  constructor(
    keyboard: KeyboardAutomation,
    mouse: MouseAutomation,
    screen: ScreenAutomation,
    clipboard: ClipboardAutomation,
  ) {
    this.keyboard = keyboard;
    this.mouse = mouse;
    this.screen = screen;
    this.clipboard = clipboard;
  }
}

/**
 * Create an automation provider instance based on configuration
 * Supports both legacy monolithic providers and new modular providers
 */
export function createAutomationProvider(config?: AutomationConfig): AutomationProvider {
  // Initialize providers if not already done
  if (registry.getAvailableProviders().clipboards.length === 0) {
    initializeProviders();
  }

  if (!config || !config.providers) {
    // Legacy behavior: use monolithic provider
    const type = config?.provider || 'keysender';
    const providerType = type.toLowerCase();

    // Return cached instance if available
    if (providerCache[providerType]) {
      return providerCache[providerType];
    }

    let provider: AutomationProvider;
    switch (providerType) {
      case 'keysender':
        // Dynamically import KeysenderProvider to avoid loading on non-Windows
        try {
          const { KeysenderProvider } = require('./keysender/index.js');
          provider = new KeysenderProvider();
        } catch (e) {
          // Fall back to mock provider if keysender is not available
          provider = new MockProvider();
        }
        break;
      case 'autohotkey':
        try {
          const { AutoHotkeyProvider } = require('./autohotkey/index.js');
          provider = new AutoHotkeyProvider();
        } catch (e) {
          provider = new MockProvider();
        }
        break;
      case 'mock':
        provider = new MockProvider();
        break;
      default:
        throw new Error(`Unknown provider type: ${providerType}`);
    }

    // Cache the instance
    providerCache[providerType] = provider;
    return provider;
  }

  // New modular approach
  const cacheKey = JSON.stringify(config.providers);
  if (providerCache[cacheKey]) {
    return providerCache[cacheKey];
  }

  // Get individual components from the registry
  const keyboardProvider = config.providers.keyboard
    ? registry.getKeyboard(config.providers.keyboard)
    : new MockProvider().keyboard;

  const mouseProvider = config.providers.mouse
    ? registry.getMouse(config.providers.mouse)
    : new MockProvider().mouse;

  const screenProvider = config.providers.screen
    ? registry.getScreen(config.providers.screen)
    : new MockProvider().screen;

  const clipboardProvider = config.providers.clipboard
    ? registry.getClipboard(config.providers.clipboard)
    : new MockProvider().clipboard;

  if (!keyboardProvider || !mouseProvider || !screenProvider || !clipboardProvider) {
    throw new Error('Failed to resolve all provider components');
  }

  const compositeProvider = new CompositeProvider(
    keyboardProvider,
    mouseProvider,
    screenProvider,
    clipboardProvider,
  );

  providerCache[cacheKey] = compositeProvider;
  return compositeProvider;
}