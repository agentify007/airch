import * as fs from 'node:fs';
import * as path from 'node:path';
import yaml from 'js-yaml';

export interface AirchConfig {
  readonly projectName: string;
}

export class ConfigManager {
  private readonly projectPath: string;
  private readonly configPath: string;
  private readonly airchDir: string;

  constructor(projectPath: string) {
    this.projectPath = path.resolve(projectPath);
    this.airchDir = path.join(this.projectPath, '.airch');
    this.configPath = path.join(this.airchDir, 'config.yaml');
  }

  getPath(): string {
    return this.configPath;
  }

  init(projectName: string): void {
    fs.mkdirSync(this.airchDir, { recursive: true });
    const config: AirchConfig = { projectName };
    const raw = yaml.dump(config, { lineWidth: -1 });
    fs.writeFileSync(this.configPath, raw, 'utf-8');
  }

  load(): AirchConfig | null {
    if (!fs.existsSync(this.configPath)) {
      return null;
    }
    const raw = fs.readFileSync(this.configPath, 'utf-8');
    const data = yaml.load(raw) as unknown;
    if (data !== null && typeof data === 'object' && 'projectName' in data && typeof (data as AirchConfig).projectName === 'string') {
      return { projectName: (data as AirchConfig).projectName };
    }
    return null;
  }
}
