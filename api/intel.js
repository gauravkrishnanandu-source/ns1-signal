// Vercel serverless function - fetches RSS feeds server-side (no CORS issues)
export default async function handler(req, res) {
  // Allow requests from any origin
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const company = req.query.company || 'Cloudflare';

  const FEEDS = {
    'Cloudflare':       ['https://blog.cloudflare.com/rss/'],
    'Akamai':           ['https://www.akamai.com/blog/rss'],
    'Fastly':           ['https://www.fastly.com/blog/feed', 'https://developer.fastly.com/changes/feed'],
    'AWS Route 53':     ['https://aws.amazon.com/blogs/networking-and-content-delivery/feed/'],
    'Google Cloud DNS': ['https://cloudblog.withgoogle.com/rss/', 'https://cloud.google.com/feeds/cloud-dns-release-notes.xml'],
    'Azure DNS':        ['https://azurecomcdn.azureedge.net/en-us/updates/feed/'],
    'NS1':              ['https://ns1.com/blog/rss'],
  };

  const urls = FEEDS[company] || FEEDS['Cloudflare'];
  const allItems = [];

  for (const url of urls) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'NS1-Signal/1.0', 'Accept': 'application/rss+xml, application/xml, text/xml' }
      });
      const text = await response.text();

      // Parse RSS items with regex (no DOM available in edge runtime)
      const items = [];
      const itemRegex = /<item>([\s\S]*?)<\/item>|<entry>([\s\S]*?)<\/entry>/g;
      let match;
      while ((match = itemRegex.exec(text)) !== null && items.length < 20) {
        const block = match[1] || match[2];
        const title   = (block.match(/<title[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/s)   || [])[1] || '';
        const link    = (block.match(/<link[^>]*>([^<]+)<\/link>/)                               || block.match(/<link[^>]+href="([^"]+)"/)  || [])[1] || '';
        const pubDate = (block.match(/<pubDate[^>]*>(.*?)<\/pubDate>/s)                          || block.match(/<published[^>]*>(.*?)<\/published>/s) || [])[1] || '';
        const desc    = ((block.match(/<description[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/s) || block.match(/<summary[^>]*>([\s\S]*?)<\/summary>/s) || [])[1] || '')
                          .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);

        const t = title.trim();
        if (t.length < 5) continue;

        // Classify
        const txt = (t + ' ' + desc).toLowerCase();
        let type = 'news';
        if (/pric|plan|tier|cost|billing|per month/.test(txt)) type = 'pricing';
        else if (/launch|release|announc|new feature|beta|now available|changelog|update/.test(txt)) type = 'launch';
        else if (/blog|guide|tutorial|how.to|case study|webinar/.test(txt)) type = 'blog';

        items.push({
          title: t,
          summary: desc,
          url: link.trim(),
          date: pubDate.trim(),
          type,
          source: url.includes('blog.cloudflare') ? 'Cloudflare Blog'
                : url.includes('fastly.com/blog') ? 'Fastly Blog'
                : url.includes('developer.fastly') ? 'Fastly Changelog'
                : url.includes('akamai.com/blog') ? 'Akamai Blog'
                : url.includes('aws.amazon.com/blogs') ? 'AWS Networking Blog'
                : url.includes('aws.amazon.com/new') ? 'AWS Whats New'
                : url.includes('cloudblog') ? 'Google Cloud Blog'
                : url.includes('cloud-dns-release') ? 'Cloud DNS Releases'
                : url.includes('azurecomcdn') ? 'Azure Updates'
                : url.includes('microsoft.com') ? 'Azure Networking Blog'
                : url.includes('ns1.com') ? 'NS1 Blog'
                : company + ' Blog'
        });
      }
      allItems.push(...items);
    } catch (e) {
      console.error('Feed error:', url, e.message);
    }
  }

  // Deduplicate by title
  const seen = new Set();
  const deduped = allItems.filter(item => {
    const key = item.title.slice(0, 60).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  res.status(200).json({ company, items: deduped });
}
