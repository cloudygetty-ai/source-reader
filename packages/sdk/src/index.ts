import { HttpClient } from './client';
import { RepositoriesAPI } from './repositories';
import { FilesAPI } from './files';
import { SearchAPI } from './search';
import { GraphAPI } from './graph';
import { ClientConfig } from './types';

export * from './types';

export class SourceReaderClient {
  public repositories: RepositoriesAPI;
  public files: FilesAPI;
  public search: SearchAPI;
  public graph: GraphAPI;

  private client: HttpClient;

  constructor(config: ClientConfig) {
    this.client = new HttpClient(config);
    this.repositories = new RepositoriesAPI(this.client);
    this.files = new FilesAPI(this.client);
    this.search = new SearchAPI(this.client);
    this.graph = new GraphAPI(this.client);
  }
}

export default SourceReaderClient;
