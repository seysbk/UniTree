import assert from 'node:assert/strict'
import test from 'node:test'

import { allowedChildren, buildCourseMetadata, collectBranchIds, extractCourseForm, filterUniversities, findTreePath } from '../src/appLogic.js'

const tree = {
  id: 'university', name: 'Test University', node_type: 'university', children: [
    { id: 'department', name: 'Computer Science', node_type: 'department', children: [
      { id: 'programme', name: 'BSc Computing', node_type: 'programme', children: [] },
    ] },
  ],
}

test('filters universities case-insensitively', () => {
  const result = filterUniversities([{ name: 'KNUST' }, { name: 'University of Ghana' }], 'ghana')
  assert.deepEqual(result.map((university) => university.name), ['University of Ghana'])
})

test('finds the complete path through a nested academic tree', () => {
  const path = findTreePath(tree, 'programme')
  assert.deepEqual(path.map((node) => node.name), ['Test University', 'Computer Science', 'BSc Computing'])
})

test('exposes the valid child types used by the admin form', () => {
  assert.deepEqual(allowedChildren.department, ['programme'])
  assert.deepEqual(allowedChildren.course, [])
})

test('builds and extracts structured course metadata', () => {
  const metadata = buildCourseMetadata({
    code: ' CSC 201 ',
    credits: '3',
    category: 'Core',
    description: 'Trees and graphs.',
  })
  assert.deepEqual(metadata, {
    code: 'CSC 201',
    credits: 3,
    category: 'Core',
    description: 'Trees and graphs.',
  })
  assert.deepEqual(extractCourseForm(metadata), {
    code: 'CSC 201',
    credits: 3,
    category: 'Core',
    description: 'Trees and graphs.',
  })
  assert.deepEqual(extractCourseForm({}), {
    code: '',
    credits: '',
    category: 'Core',
    description: '',
  })
})

test('collects all expandable branch node ids', () => {
  assert.deepEqual(collectBranchIds(tree), ['university', 'department'])
  assert.deepEqual(collectBranchIds(null), [])
})
