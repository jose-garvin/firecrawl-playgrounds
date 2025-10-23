import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

async function testWaitForSelectorScrape() {
  console.log('🎯 Testing Firecrawl waitForSelector with Scrape Method...\n');
  
  const testUrl = 'https://usdemos.bmo.com/en/home';
  const selector1 = '.featured_content_with_category__category';
  const selector2 = '.emulator_step-1';
  
  try {
    // Test 1: Basic waitForSelector with single selector
    console.log('📄 Test 1: Basic waitForSelector with single selector');
    console.log(`URL: ${testUrl}`);
    console.log(`Waiting for selector: ${selector1}`);
    
    const startTime = Date.now();
    
    const result1 = await firecrawl.scrape(testUrl, {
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
    });
    
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    console.log(`✅ Scrape completed in ${duration}s`);
    console.log(`   Status: ${result1.metadata?.statusCode || 'N/A'}`);
    console.log(`   Title: ${result1.metadata?.title || 'N/A'}`);
    console.log(`   Markdown length: ${result1.markdown?.length || 0} characters`);
    console.log(`   HTML length: ${result1.html?.length || 0} characters`);
    
    // Check if the waited element is present in the content
    const hasSelector1 = result1.html?.includes('featured_content_with_category__category') || 
                        result1.markdown?.includes('featured_content_with_category__category');
    console.log(`   Found selector1 in content: ${hasSelector1 ? '✅' : '❌'}`);
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Test 2: waitForSelector with OR operator (comma-separated selectors)
    console.log('📄 Test 2: waitForSelector with OR operator (comma-separated)');
    console.log(`URL: ${testUrl}`);
    console.log(`Waiting for selectors: ${selector1} OR ${selector2}`);
    
    const startTime2 = Date.now();
    
    const result2 = await firecrawl.scrape(testUrl, {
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
    });
    
    const endTime2 = Date.now();
    const duration2 = ((endTime2 - startTime2) / 1000).toFixed(2);
    
    console.log(`✅ Scrape completed in ${duration2}s`);
    console.log(`   Status: ${result2.metadata?.statusCode || 'N/A'}`);
    console.log(`   Title: ${result2.metadata?.title || 'N/A'}`);
    console.log(`   Markdown length: ${result2.markdown?.length || 0} characters`);
    console.log(`   HTML length: ${result2.html?.length || 0} characters`);
    
    // Check if either selector is present
    const hasSelector1Or2 = result2.html?.includes('featured_content_with_category__category') || 
                           result2.html?.includes('emulator_step-1') ||
                           result2.markdown?.includes('featured_content_with_category__category') ||
                           result2.markdown?.includes('emulator_step-1');
    console.log(`   Found either selector in content: ${hasSelector1Or2 ? '✅' : '❌'}`);
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Test 3: waitForSelector with AND operator (concatenated selectors)
    console.log('📄 Test 3: waitForSelector with AND operator (concatenated)');
    console.log(`URL: ${testUrl}`);
    console.log(`Waiting for selectors: ${selector1} AND ${selector2}`);
    
    const startTime3 = Date.now();
    
    const result3 = await firecrawl.scrape(testUrl, {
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
    });
    
    const endTime3 = Date.now();
    const duration3 = ((endTime3 - startTime3) / 1000).toFixed(2);
    
    console.log(`✅ Scrape completed in ${duration3}s`);
    console.log(`   Status: ${result3.metadata?.statusCode || 'N/A'}`);
    console.log(`   Title: ${result3.metadata?.title || 'N/A'}`);
    console.log(`   Markdown length: ${result3.markdown?.length || 0} characters`);
    console.log(`   HTML length: ${result3.html?.length || 0} characters`);
    
    // Check if both selectors are present
    const hasBothSelectors = result3.html?.includes('featured_content_with_category__category') && 
                            result3.html?.includes('emulator_step-1');
    console.log(`   Found both selectors in content: ${hasBothSelectors ? '✅' : '❌'}`);
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Test 4: waitForSelector with complex CSS selector
    console.log('📄 Test 4: waitForSelector with complex CSS selector');
    console.log(`URL: ${testUrl}`);
    console.log(`Waiting for complex selector: div.${selector1.replace('.', '')} or span.${selector2.replace('.', '')}`);
    
    const startTime4 = Date.now();
    
    const result4 = await firecrawl.scrape(testUrl, {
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
    });
    
    const endTime4 = Date.now();
    const duration4 = ((endTime4 - startTime4) / 1000).toFixed(2);
    
    console.log(`✅ Scrape completed in ${duration4}s`);
    console.log(`   Status: ${result4.metadata?.statusCode || 'N/A'}`);
    console.log(`   Title: ${result4.metadata?.title || 'N/A'}`);
    console.log(`   Markdown length: ${result4.markdown?.length || 0} characters`);
    console.log(`   HTML length: ${result4.html?.length || 0} characters`);
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Summary
    console.log('📊 Test Summary:');
    console.log(`   Test 1 (Single selector): ${duration}s`);
    console.log(`   Test 2 (OR operator): ${duration2}s`);
    console.log(`   Test 3 (AND operator): ${duration3}s`);
    console.log(`   Test 4 (Complex selector): ${duration4}s`);
    
  } catch (error) {
    console.error('❌ Error during waitForSelector scrape test:', error.message);
    console.error('   Error details:', error);
  }
}

// Run the test
testWaitForSelectorScrape().catch(console.error);
