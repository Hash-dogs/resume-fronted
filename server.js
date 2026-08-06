// const express = require('express')
// const mysql = require('mysql2/promise')
// const path = require('path')

// const app = express()
// const PORT = 3000

// // MySQL 连接配置
// const pool = mysql.createPool({
//   host: '10.5.2.17',
//   port: 3306,
//   user: 'root',
//   password: '123456',
//   database: 'auditing',
//   waitForConnections: true,
// })

// // 托管静态页面
// app.use(express.static(path.join(__dirname, 'public')))
// app.use(express.json())

// // GET /api/jobs
// app.get('/api/jobs', async (req, res) => {
//   try {
//     const [rows] = await pool.query(
//       `SELECT id, position FROM \`jd\` WHERE position IS NOT NULL AND position != '' ORDER BY position`
//     )
//     res.json({ jobs: rows.map(r => ({ id: r.id, position: r.position })) })
//   } catch (err) {
//     res.status(500).json({ error: err.message })
//   }
// })

// // GET /api/jd?position=xxx  -- 查询某个岗位的 JD 内容
// app.get('/api/jd', async (req, res) => {
//   try {
//     const { position } = req.query
//     if (!position) return res.status(400).json({ error: 'missing position' })
//     const [rows] = await pool.query(
//       'SELECT id, position, jd_content FROM `jd` WHERE position = ? LIMIT 1',
//       [position]
//     )
//     if (rows.length === 0) return res.json({ id: null, position, jd_content: '' })
//     res.json(rows[0])
//   } catch (err) {
//     res.status(500).json({ error: err.message })
//   }
// })

// // POST /api/jd  -- 更新 JD 内容（UPDATE 语句）
// app.post('/api/jd', async (req, res) => {
//   try {
//     const { id, jd_content } = req.body
//     if (!id || typeof jd_content !== 'string') return res.status(400).json({ error: 'invalid params' })
//     const [result] = await pool.query(
//       'UPDATE `jd` SET jd_content = ? WHERE id = ?',
//       [jd_content, id]
//     )
//     res.json({ success: true, affectedRows: result.affectedRows })
//   } catch (err) {
//     res.status(500).json({ error: err.message })
//   }
// })

// // GET /api/resumes/counts
// app.get('/api/resumes/counts', async (req, res) => {
//   try {
//     const [rows] = await pool.query(
//       `SELECT COUNT(*) AS total, SUM(CASE WHEN result = '通过' THEN 1 ELSE 0 END) AS passCount FROM \`resume_ai_result\``
//     )
//     res.json({ total: rows[0].total, passCount: rows[0].passCount || 0 })
//   } catch (err) {
//     res.status(500).json({ error: err.message })
//   }
// })

// // GET /api/resumes
// app.get('/api/resumes', async (req, res) => {
//   try {
//     const { result, sortBy = 'updated_at', offset = 0 } = req.query
//     const params = []

//     let where = ''
//     if (result === '通过' || result === '不通过') {
//       where = 'WHERE result = ?'
//       params.push(result)
//     }

//     let orderBy = 'ORDER BY updated_at DESC'
//     if (sortBy === 'score') {
//       // score 列为 varchar，需转数值比较，否则 '8' > '65' 按字典序排错
//       orderBy = 'ORDER BY score + 0 DESC'
//     }

//     const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM \`resume_ai_result\` ${where}`, params)

//     const fields = 'id, resume_id, basic_info, jd_analysis, summary, score, result, updated_at'
//     const [rows] = await pool.query(
//       `SELECT ${fields} FROM \`resume_ai_result\` ${where} ${orderBy} LIMIT 1 OFFSET ?`,
//       [...params, parseInt(offset)]
//     )

//     res.json({ data: rows[0] || null, total })
//   } catch (err) {
//     res.status(500).json({ error: err.message })
//   }
// })

// // GET /api/resumes/:id
// app.get('/api/resumes/:id', async (req, res) => {
//   try {
//     const [rows] = await pool.query('SELECT all_lo FROM `resume_ai_result` WHERE id = ?', [req.params.id])
//     if (rows.length === 0) return res.status(404).json({ error: 'not found' })
//     res.json({ all_lo: rows[0].all_lo })
//   } catch (err) {
//     res.status(500).json({ error: err.message })
//   }
// })

// app.listen(PORT, () => {
//   console.log(`Server running at http://localhost:${PORT}`)
// })

const express = require('express')
const mysql = require('mysql2/promise')
const path = require('path')

const app = express()
const PORT = 3000

// MySQL 连接配置
const pool = mysql.createPool({
  host: '10.5.2.17',
  port: 3306,
  user: 'root',
  password: '123456',
  database: 'auditing',
  waitForConnections: true,
})

// 托管静态页面
app.use(express.static(path.join(__dirname, 'public')))
app.use(express.json())

// GET /api/jobs
app.get('/api/jobs', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, position FROM \`jd\` WHERE position IS NOT NULL AND position != '' ORDER BY position`
    )
    res.json({ jobs: rows.map(r => ({ id: r.id, position: r.position })) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/jd?position=xxx  -- 查询某个岗位的 JD 内容
app.get('/api/jd', async (req, res) => {
  try {
    const { position } = req.query
    if (!position) return res.status(400).json({ error: 'missing position' })
    const [rows] = await pool.query(
      'SELECT id, position, jd_content FROM `jd` WHERE position = ? LIMIT 1',
      [position]
    )
    if (rows.length === 0) return res.json({ id: null, position, jd_content: '' })
    res.json(rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/jd  -- 更新 JD 内容（UPDATE 语句）
app.post('/api/jd', async (req, res) => {
  try {
    const { id, jd_content } = req.body
    if (!id || typeof jd_content !== 'string') return res.status(400).json({ error: 'invalid params' })
    const [result] = await pool.query(
      'UPDATE `jd` SET jd_content = ? WHERE id = ?',
      [jd_content, id]
    )
    res.json({ success: true, affectedRows: result.affectedRows })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/resume-jobs  -- 简历数据查看的岗位检索条件，来自 resume_ai_result.job
app.get('/api/resume-jobs', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT DISTINCT job FROM \`resume_ai_result\` WHERE job IS NOT NULL AND job != '' ORDER BY job`
    )
    res.json({ jobs: rows.map(r => r.job) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/resumes/counts
app.get('/api/resumes/counts', async (req, res) => {
  try {
    const { job } = req.query
    const params = []
    let where = ''
    if (job) {
      where = 'WHERE job = ?'
      params.push(job)
    }
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS total, SUM(CASE WHEN result = '通过' THEN 1 ELSE 0 END) AS passCount FROM \`resume_ai_result\` ${where}`,
      params
    )
    res.json({ total: rows[0].total, passCount: rows[0].passCount || 0 })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/resumes
app.get('/api/resumes', async (req, res) => {
  try {
    const { result, job, sortBy = 'updated_at', offset = 0 } = req.query
    const params = []
    const conds = []

    if (result === '通过' || result === '不通过') {
      conds.push('result = ?')
      params.push(result)
    }
    if (job) {
      conds.push('job = ?')
      params.push(job)
    }
    const where = conds.length ? 'WHERE ' + conds.join(' AND ') : ''

    let orderBy = 'ORDER BY updated_at DESC'
    if (sortBy === 'score') {
      // score 列为 varchar，需转数值比较，否则 '8' > '65' 按字典序排错
      orderBy = 'ORDER BY score + 0 DESC'
    }

    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM \`resume_ai_result\` ${where}`, params)

    const fields = 'id, resume_id, basic_info, jd_analysis, summary, score, result, updated_at'
    const [rows] = await pool.query(
      `SELECT ${fields} FROM \`resume_ai_result\` ${where} ${orderBy} LIMIT 1 OFFSET ?`,
      [...params, parseInt(offset)]
    )

    res.json({ data: rows[0] || null, total })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/resumes/:id
app.get('/api/resumes/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT all_lo FROM `resume_ai_result` WHERE id = ?', [req.params.id])
    if (rows.length === 0) return res.status(404).json({ error: 'not found' })
    res.json({ all_lo: rows[0].all_lo })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})

