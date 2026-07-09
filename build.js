const fs = require('fs');
const path = require('path');

const blogDir = path.join(__dirname, 'blog');
const outputFile = path.join(__dirname, 'posts.json');

// Simple function to parse frontmatter from markdown
function parseFrontMatter(fileContent) {
    const regex = /^---\s*[\r\n]+([\s\S]*?)[\r\n]+---\s*[\r\n]+([\s\S]*)$/;
    const match = fileContent.match(regex);
    
    if (!match) return null;
    
    const yamlString = match[1];
    const body = match[2];
    
    const data = {};
    yamlString.split('\n').forEach(line => {
        const separatorIdx = line.indexOf(':');
        if (separatorIdx > -1) {
            const key = line.substring(0, separatorIdx).trim();
            let value = line.substring(separatorIdx + 1).trim();
            // Remove surrounding quotes if any
            if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
                value = value.substring(1, value.length - 1);
            }
            data[key] = value;
        }
    });
    
    return { data, body };
}

function buildPostsJson() {
    console.log('Building posts.json from blog directory...');
    
    if (!fs.existsSync(blogDir)) {
        console.log('Blog directory does not exist, creating it...');
        fs.mkdirSync(blogDir);
    }
    
    const files = fs.readdirSync(blogDir);
    const posts = [];
    
    files.forEach(file => {
        if (file.endsWith('.md')) {
            const filePath = path.join(blogDir, file);
            const content = fs.readFileSync(filePath, 'utf-8');
            const parsed = parseFrontMatter(content);
            
            if (parsed) {
                posts.push({
                    slug: file.replace('.md', ''),
                    ...parsed.data
                });
            }
        }
    });
    
    // Sort posts by date descending
    posts.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    fs.writeFileSync(outputFile, JSON.stringify(posts, null, 2));
    console.log(`Successfully built posts.json with ${posts.length} posts.`);
}

buildPostsJson();
