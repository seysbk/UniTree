export const allowedChildren = {
  university: ['college', 'faculty', 'school', 'department'],
  college: ['faculty', 'school', 'department'],
  faculty: ['college', 'school', 'department'],
  school: ['department'],
  department: ['programme'],
  programme: ['level'],
  level: ['semester'],
  semester: ['course'],
  course: [],
}

export function filterUniversities(universities, query) {
  const normalized = query.trim().toLowerCase()
  return universities.filter((university) => university.name.toLowerCase().includes(normalized))
}

export function findTreePath(node, targetId, path = []) {
  if (!node) return null
  const nextPath = [...path, node]
  if (node.id === targetId) return nextPath
  for (const child of node.children || []) {
    const result = findTreePath(child, targetId, nextPath)
    if (result) return result
  }
  return null
}

export function buildCourseMetadata({ code = '', credits = '', category = 'Core', description = '' }) {
  const metadata = {}
  if (code.trim()) metadata.code = code.trim()
  if (String(credits).trim() !== '' && !Number.isNaN(Number(credits))) metadata.credits = Number(credits)
  if (category.trim()) metadata.category = category.trim()
  if (description.trim()) metadata.description = description.trim()
  return metadata
}

export function extractCourseForm(metadata = {}) {
  return {
    code: metadata.code || '',
    credits: metadata.credits ?? '',
    category: metadata.category || 'Core',
    description: metadata.description || '',
  }
}

export function collectBranchIds(node) {
  if (!node || !node.children?.length) return []
  const ids = [node.id]
  for (const child of node.children) {
    ids.push(...collectBranchIds(child))
  }
  return ids
}
