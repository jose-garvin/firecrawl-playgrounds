import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';

dotenv.config();

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

async function webSocketBugDemo() {
  
  const { id } = await firecrawl.startCrawl('https://www.firecrawl.dev/', {
    limit: 3,
  });

  console.log(`✅ Crawl started! Job ID: ${id}`);

  const watcher = firecrawl.watcher(id, { 
    kind: 'crawl', 
    pollInterval: 2, 
    timeout: 60 
  });

  let documentCount = 0;
  let doneEventReceived = false;

  return new Promise((resolve, reject) => {
    watcher.on('document', (doc) => {
      documentCount++;
      console.log(`📄 DOCUMENT EVENT #${documentCount}: ${doc.metadata?.title || 'Processing...'}`);
    });

    watcher.on('error', (err) => {
      console.error('❌ WebSocket error:', err?.error || err);
      reject(err);
    });

    watcher.on('done', (state) => {
      doneEventReceived = true;
      console.log('\n🔍 BUG DEMONSTRATION:');
      console.log(`   Documents received via WebSocket: ${documentCount}`);
      console.log(`   Data length in 'done' event: ${state.data?.length || 0}`);
      console.log(`   Status: ${state.status}`);
      console.log(`   Total: ${state.total || 'N/A'}`);
      
      if (documentCount === 0 && state.data?.length === 0) {
        console.log('\n⚠️  BUG CONFIRMED: No documents received via WebSocket AND no data in final status');
        console.log('   This indicates a timing issue where "done" event fires before "document" events');
      } else if (documentCount > 0 && state.data?.length === 0) {
        console.log('\n⚠️  PARTIAL BUG: Documents received via WebSocket but no data in final status');
      } else {
        console.log('\n✅ No bug detected in this run');
      }
      
      resolve(state);
    });

    watcher.start().catch(reject);
  });
}

// Run the demonstration
webSocketBugDemo().then(() => {
  console.log('\n🎉 Bug demonstration completed!');
  process.exit(0);
}).catch(error => {
  console.error('💥 Error:', error);
  process.exit(1);
});
