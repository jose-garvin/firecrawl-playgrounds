import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

async function testRobotsCrawl() {
  console.log('🤖 Testing Firecrawl Async Crawl with getCrawlErrors...\n');
  
  const targetUrl = 'https://www.cloudflare.com/en-gb/searchresults/?language=English';
  
  try {
    console.log(`📄 Starting async crawl...`);
    console.log(`URL: ${targetUrl}`);
    console.log(`⏰ Starting at: ${new Date().toISOString()}\n`);
    
    const overallStartTime = Date.now();
    
    // ============================================================================
    // OPCIONES PARA HACER CRAWLS EN FIRECRAWL (3 formas, NO todas requieren polling):
    // ============================================================================
    //
    // 1. crawl() - SIN POLLING (bloqueante)
    //    const result = await firecrawl.crawl(url, options);
    //    ✅ Espera hasta que termine completamente, no necesitas polling
    //
    // 2. startCrawl() + polling manual - CON POLLING (lo que estamos haciendo aquí)
    //    const started = await firecrawl.startCrawl(url, options);
    //    while (status !== 'completed') {
    //      status = await firecrawl.getCrawlStatus(started.id);
    //    }
    //    ⚠️  Requiere hacer polling manual cada X segundos
    //
    // 3. startCrawl() + watcher() (WebSockets) - SIN POLLING MANUAL
    //    const { id } = await firecrawl.startCrawl(url, options);
    //    const watcher = firecrawl.watcher(id, { kind: 'crawl' });
    //    watcher.on('done', (state) => { /* termina automáticamente */ });
    //    await watcher.start(); // Espera hasta que termine, SIN polling manual
    //    ✅ Usa WebSockets, recibes eventos en tiempo real, NO necesitas polling
    //
    // ============================================================================
    // Este ejemplo usa la opción 2 (polling manual) para demostrar getCrawlErrors
    // ============================================================================
    //
    // El 'await' aquí solo espera la respuesta HTTP de la API con el job ID,
    // NO espera a que el crawl termine. El crawl continúa ejecutándose en el servidor.
    const started = await firecrawl.startCrawl(targetUrl, {
      limit: 10,
      scrapeOptions: {
        formats: ['markdown']
      },
    });
    
    console.log(`✅ Async crawl started! Job ID: ${started.id}`);
    console.log(`   ⚠️  El crawl está ejecutándose en el servidor`);
    console.log(`   📝 Usando polling manual (opción 2 de 3 disponibles)`);
    console.log(`   💡 Alternativa: usar watcher() con WebSockets para evitar polling manual`);
    
    const startTime = Date.now();
    let attempts = 0;
    const maxAttempts = 30; // Maximum polling attempts
    const pollInterval = 3000; // 3 seconds
    
    // Poll for completion - Consultamos periódicamente el estado del crawl
    // porque startCrawl() no espera a que termine, solo lo inicia
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, pollInterval));
      
      const snapshot = await firecrawl.getCrawlStatus(started.id);
      const elapsed = Math.round((Date.now() - startTime) / 1000);
      
      console.log(`📊 Status check #${attempts + 1} (${elapsed}s): ${snapshot.status}`);
      
      if (snapshot.status === 'completed') {
        const totalDuration = Date.now() - overallStartTime;
        const totalDurationSeconds = (totalDuration / 1000).toFixed(2);
        
        console.log(`\n✅ CRAWL COMPLETED!`);
        console.log(`⏱️  Total time: ${totalDurationSeconds}s`);
        console.log(`   Total pages: ${snapshot.total}`);
        console.log(`   Credits used: ${snapshot.creditsUsed}`);
        console.log(`   Data entries: ${snapshot.data?.length || 0}`);
        
        // Now call getCrawlErrors to see what it returns
        console.log(`\n🔍 Calling getCrawlErrors(${started.id})...`);
        console.log('='.repeat(80));
        
        try {
          const errors = await firecrawl.getCrawlErrors(started.id);
          
          console.log(`\n📋 getCrawlErrors Response:`);
          console.log(JSON.stringify(errors, null, 2));
          
          console.log(`\n📊 Error Summary:`);
          console.log(`   Errors array length: ${errors.errors?.length || 0}`);
          console.log(`   Robots blocked array length: ${errors.robotsBlocked?.length || 0}`);
          
          if (errors.errors && errors.errors.length > 0) {
            console.log(`\n❌ Errors found (${errors.errors.length}):`);
            errors.errors.forEach((error, index) => {
              console.log(`   ${index + 1}. URL: ${error.url || 'N/A'}`);
              console.log(`      Error: ${error.error || 'N/A'}`);
              if (error.statusCode) {
                console.log(`      Status Code: ${error.statusCode}`);
              }
            });
          } else {
            console.log(`\n✅ No errors found`);
          }
          
          if (errors.robotsBlocked && errors.robotsBlocked.length > 0) {
            console.log(`\n🚫 Robots.txt blocked URLs (${errors.robotsBlocked.length}):`);
            errors.robotsBlocked.forEach((url, index) => {
              console.log(`   ${index + 1}. ${url}`);
            });
          } else {
            console.log(`\n✅ No robots.txt blocks found`);
          }
          
          // Show structure analysis
          console.log(`\n🔬 Response Structure Analysis:`);
          console.log(`   Type: ${typeof errors}`);
          console.log(`   Keys: ${Object.keys(errors).join(', ')}`);
          if (errors.errors) {
            console.log(`   errors type: ${Array.isArray(errors.errors) ? 'Array' : typeof errors.errors}`);
            if (errors.errors.length > 0) {
              console.log(`   First error keys: ${Object.keys(errors.errors[0]).join(', ')}`);
            }
          }
          if (errors.robotsBlocked) {
            console.log(`   robotsBlocked type: ${Array.isArray(errors.robotsBlocked) ? 'Array' : typeof errors.robotsBlocked}`);
          }
          
        } catch (error) {
          console.error(`\n❌ Error calling getCrawlErrors:`, error.message);
          console.error(`   Error details:`, error);
        }
        
        console.log('\n' + '='.repeat(80));
        console.log('✅ Test completed successfully!');
        
        return;
      } else if (snapshot.status === 'failed') {
        console.error(`\n❌ Crawl failed!`);
        console.error(`   Status: ${snapshot.status}`);
        
        // Try to get errors even if crawl failed
        try {
          const errors = await firecrawl.getCrawlErrors(started.id);
          console.log(`\n🔍 getCrawlErrors Response (after failure):`);
          console.log(JSON.stringify(errors, null, 2));
        } catch (error) {
          console.error(`   Could not retrieve errors: ${error.message}`);
        }
        
        return;
      }
      
      attempts++;
    }
    
    console.error(`\n⏰ Timeout: Crawl did not complete within ${maxAttempts * pollInterval / 1000} seconds`);
    console.log(`   Final status: ${(await firecrawl.getCrawlStatus(started.id)).status}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('   Stack:', error.stack);
    process.exit(1);
  }
}

// Run the test
testRobotsCrawl()
  .then(() => {
    console.log('\n🎉 Test finished!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Test failed:', error);
    process.exit(1);
  });

