import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

async function testWaitForSelectorCrawl() {
  console.log('🎯 Testing Firecrawl waitForSelector with Crawl Method...\n');
  
  const testUrl = 'https://usdemos.bmo.com/en/home';
  const selector1 = '.featured_content_with_category__category';
  const selector2 = '.emulator_step-1';
  
  try {
    // Test 1: Basic waitForSelector with single selector in crawl
    console.log('📄 Test 1: Basic waitForSelector with single selector in crawl');
    console.log(`URL: ${testUrl}`);
    console.log(`Waiting for selector: ${selector1}`);
    
    const startTime = Date.now();
    
    const result1 = await firecrawl.crawl(testUrl, {
      limit: 3,
      scrapeOptions: {
        formats: ['markdown', 'html'],
        onlyMainContent: false,
        timeout: 30000,
        waitFor: 2000,
        actions: [
          {
            type: 'wait',
            selector: selector1,
            timeout: 10000
          },
          {
            type: 'scrape'
          }
        ]
      },
      allowExternalLinks: false,
      allowSubdomains: true,
      maxConcurrency: 1,
      delay: 1
    });
    
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    console.log(`✅ Crawl completed in ${duration}s`);
    console.log(`   Status: ${result1.status}`);
    console.log(`   Total pages: ${result1.total}`);
    console.log(`   Completed: ${result1.completed}`);
    console.log(`   Credits used: ${result1.creditsUsed}`);
    console.log(`   Data entries: ${result1.data?.length || 0}`);
    
    if (result1.data && result1.data.length > 0) {
      const firstPage = result1.data[0];
      console.log(`   First page title: ${firstPage.metadata?.title || 'N/A'}`);
      console.log(`   First page status: ${firstPage.metadata?.statusCode || 'N/A'}`);
      console.log(`   First page markdown length: ${firstPage.markdown?.length || 0} characters`);
      
      // Check if the waited element is present in the first page
      const hasSelector1 = firstPage.html?.includes('featured_content_with_category__category') || 
                          firstPage.markdown?.includes('featured_content_with_category__category');
      console.log(`   Found selector1 in first page: ${hasSelector1 ? '✅' : '❌'}`);
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Test 2: waitForSelector with OR operator in crawl
    console.log('📄 Test 2: waitForSelector with OR operator in crawl');
    console.log(`URL: ${testUrl}`);
    console.log(`Waiting for selectors: ${selector1} OR ${selector2}`);
    
    const startTime2 = Date.now();
    
    const result2 = await firecrawl.crawl(testUrl, {
      limit: 3,
      scrapeOptions: {
        formats: ['markdown', 'html'],
        onlyMainContent: false,
        timeout: 30000,
        waitFor: 2000,
        actions: [
          {
            type: 'wait',
            selector: `${selector1}, ${selector2}`, // OR operator
            timeout: 10000
          },
          {
            type: 'scrape'
          }
        ]
      },
      allowExternalLinks: false,
      allowSubdomains: true,
      maxConcurrency: 1,
      delay: 1
    });
    
    const endTime2 = Date.now();
    const duration2 = ((endTime2 - startTime2) / 1000).toFixed(2);
    
    console.log(`✅ Crawl completed in ${duration2}s`);
    console.log(`   Status: ${result2.status}`);
    console.log(`   Total pages: ${result2.total}`);
    console.log(`   Completed: ${result2.completed}`);
    console.log(`   Credits used: ${result2.creditsUsed}`);
    console.log(`   Data entries: ${result2.data?.length || 0}`);
    
    if (result2.data && result2.data.length > 0) {
      const firstPage = result2.data[0];
      console.log(`   First page title: ${firstPage.metadata?.title || 'N/A'}`);
      console.log(`   First page status: ${firstPage.metadata?.statusCode || 'N/A'}`);
      
      // Check if either selector is present
      const hasSelector1Or2 = firstPage.html?.includes('featured_content_with_category__category') || 
                             firstPage.html?.includes('emulator_step-1') ||
                             firstPage.markdown?.includes('featured_content_with_category__category') ||
                             firstPage.markdown?.includes('emulator_step-1');
      console.log(`   Found either selector in first page: ${hasSelector1Or2 ? '✅' : '❌'}`);
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Test 3: waitForSelector with AND operator in crawl
    console.log('📄 Test 3: waitForSelector with AND operator in crawl');
    console.log(`URL: ${testUrl}`);
    console.log(`Waiting for selectors: ${selector1} AND ${selector2}`);
    
    const startTime3 = Date.now();
    
    const result3 = await firecrawl.crawl(testUrl, {
      limit: 3,
      scrapeOptions: {
        formats: ['markdown', 'html'],
        onlyMainContent: false,
        timeout: 30000,
        waitFor: 2000,
        actions: [
          {
            type: 'wait',
            selector: `${selector1}${selector2}`, // AND operator (no space)
            timeout: 10000
          },
          {
            type: 'scrape'
          }
        ]
      },
      allowExternalLinks: false,
      allowSubdomains: true,
      maxConcurrency: 1,
      delay: 1
    });
    
    const endTime3 = Date.now();
    const duration3 = ((endTime3 - startTime3) / 1000).toFixed(2);
    
    console.log(`✅ Crawl completed in ${duration3}s`);
    console.log(`   Status: ${result3.status}`);
    console.log(`   Total pages: ${result3.total}`);
    console.log(`   Completed: ${result3.completed}`);
    console.log(`   Credits used: ${result3.creditsUsed}`);
    console.log(`   Data entries: ${result3.data?.length || 0}`);
    
    if (result3.data && result3.data.length > 0) {
      const firstPage = result3.data[0];
      console.log(`   First page title: ${firstPage.metadata?.title || 'N/A'}`);
      console.log(`   First page status: ${firstPage.metadata?.statusCode || 'N/A'}`);
      
      // Check if both selectors are present
      const hasBothSelectors = firstPage.html?.includes('featured_content_with_category__category') && 
                              firstPage.html?.includes('emulator_step-1');
      console.log(`   Found both selectors in first page: ${hasBothSelectors ? '✅' : '❌'}`);
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Test 4: waitForSelector with complex CSS selector in crawl
    console.log('📄 Test 4: waitForSelector with complex CSS selector in crawl');
    console.log(`URL: ${testUrl}`);
    console.log(`Waiting for complex selector: div.${selector1.replace('.', '')} or span.${selector2.replace('.', '')}`);
    
    const startTime4 = Date.now();
    
    const result4 = await firecrawl.crawl(testUrl, {
      limit: 3,
      scrapeOptions: {
        formats: ['markdown', 'html'],
        onlyMainContent: false,
        timeout: 30000,
        waitFor: 2000,
        actions: [
          {
            type: 'wait',
            selector: `div${selector1}, span${selector2}`, // Complex selector with OR
            timeout: 10000
          },
          {
            type: 'scrape'
          }
        ]
      },
      allowExternalLinks: false,
      allowSubdomains: true,
      maxConcurrency: 1,
      delay: 1
    });
    
    const endTime4 = Date.now();
    const duration4 = ((endTime4 - startTime4) / 1000).toFixed(2);
    
    console.log(`✅ Crawl completed in ${duration4}s`);
    console.log(`   Status: ${result4.status}`);
    console.log(`   Total pages: ${result4.total}`);
    console.log(`   Completed: ${result4.completed}`);
    console.log(`   Credits used: ${result4.creditsUsed}`);
    console.log(`   Data entries: ${result4.data?.length || 0}`);
    
    if (result4.data && result4.data.length > 0) {
      const firstPage = result4.data[0];
      console.log(`   First page title: ${firstPage.metadata?.title || 'N/A'}`);
      console.log(`   First page status: ${firstPage.metadata?.statusCode || 'N/A'}`);
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Test 5: Async crawl with waitForSelector
    console.log('📄 Test 5: Async crawl with waitForSelector');
    console.log(`URL: ${testUrl}`);
    console.log(`Starting async crawl with waitForSelector...`);
    
    const startTime5 = Date.now();
    
    const started = await firecrawl.startCrawl(testUrl, {
      limit: 3,
      scrapeOptions: {
        formats: ['markdown', 'html'],
        onlyMainContent: false,
        timeout: 30000,
        waitFor: 2000,
        actions: [
          {
            type: 'wait',
            selector: `${selector1}, ${selector2}`, // OR operator
            timeout: 10000
          },
          {
            type: 'scrape'
          }
        ]
      },
      allowExternalLinks: false,
      allowSubdomains: true,
      maxConcurrency: 1,
      delay: 1
    });
    
    console.log(`✅ Async crawl started! Job ID: ${started.id}`);
    
    // Wait for completion
    let attempts = 0;
    const maxAttempts = 30;
    let finalResult = null;
    
    while (attempts < maxAttempts) {
      const status = await firecrawl.getCrawlStatus(started.id);
      console.log(`   Attempt ${attempts + 1}: Status = ${status.status}`);
      
      if (status.status === 'completed') {
        finalResult = status;
        break;
      } else if (status.status === 'failed') {
        throw new Error(`Crawl failed: ${status.error || 'Unknown error'}`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      attempts++;
    }
    
    const endTime5 = Date.now();
    const duration5 = ((endTime5 - startTime5) / 1000).toFixed(2);
    
    if (finalResult) {
      console.log(`✅ Async crawl completed in ${duration5}s`);
      console.log(`   Status: ${finalResult.status}`);
      console.log(`   Total pages: ${finalResult.total}`);
      console.log(`   Completed: ${finalResult.completed}`);
      console.log(`   Credits used: ${finalResult.creditsUsed}`);
      console.log(`   Data entries: ${finalResult.data?.length || 0}`);
      
      if (finalResult.data && finalResult.data.length > 0) {
        const firstPage = finalResult.data[0];
        console.log(`   First page title: ${firstPage.metadata?.title || 'N/A'}`);
        console.log(`   First page status: ${firstPage.metadata?.statusCode || 'N/A'}`);
      }
    } else {
      console.log(`⚠️  Async crawl timed out after ${maxAttempts} attempts`);
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Summary
    console.log('📊 Test Summary:');
    console.log(`   Test 1 (Single selector): ${duration}s`);
    console.log(`   Test 2 (OR operator): ${duration2}s`);
    console.log(`   Test 3 (AND operator): ${duration3}s`);
    console.log(`   Test 4 (Complex selector): ${duration4}s`);
    console.log(`   Test 5 (Async crawl): ${duration5}s`);
    
  } catch (error) {
    console.error('❌ Error during waitForSelector crawl test:', error.message);
    console.error('   Error details:', error);
  }
}

// Run the test
testWaitForSelectorCrawl().catch(console.error);
