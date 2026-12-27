import { ServiceExplorerDataProvider } from './service-explorer-data-provider';
import type { Worker } from './worker';

jest.mock(
  'vscode',
  () => ({
    TreeItem: class {},
    ThemeIcon: class {},
    TreeItemCollapsibleState: { None: 0, Collapsed: 1, Expanded: 2 },
  }),
  { virtual: true },
);

test('service descriptions appear on hover without replacing inline text', async () => {
  const service = {
    interfaces: [
      {
        name: { value: 'Pets' },
        methods: [
          {
            name: { value: 'list' },
            description: [
              { value: 'List pets.' },
              { value: 'Sorted by name.' },
            ],
            parameters: [],
          },
        ],
      },
    ],
    types: [],
    enums: [
      {
        name: { value: 'Status' },
        description: [],
        members: [
          {
            content: { value: 'available' },
            description: [{ value: 'Adoptable' }],
          },
        ],
      },
    ],
  };
  const provider = new ServiceExplorerDataProvider({
    worker: { service } as unknown as Worker,
  });
  const [interfaces, , enums] = await provider.getChildren();
  const [pets] = await provider.getChildren(interfaces);
  const [list] = await provider.getChildren(pets);
  const [status] = await provider.getChildren(enums);
  const [available] = await provider.getChildren(status);

  expect(list.tooltip).toBe('List pets.\nSorted by name.');
  expect(list.description).toBe('()');
  expect(available.tooltip).toBe('Adoptable');
  expect(pets.tooltip).toBe('Pets');
  expect(status.tooltip).toBe('Status');
});
